const db = require("../models");
const Reservation = db.reservations;
const Chambre = db.chambres;
const ChambreTarif = db.ChambreTarif;
const Client = db.clients;
const Prestation = db.prestations;
const Activite = db.Activite;
const TypeActivite = db.TypeActivite;
const ReservationActivite = db.ReservationActivite;
const ReservationChambre = db.reservation_chambres;
const { Op } = db.Sequelize;
const { fn, col } = db.Sequelize;
const sequelize = db.sequelize;

const nodemailer = require("nodemailer");
require("dotenv").config();

const Transaction = db.transaction;
const moment = require("moment");

/**
 * Retourne le prix unitaire par nuit pour une chambre donnée.
 * @param {string} roomNumber - Numéro/nom de la chambre
 * @param {number} apiPrice   - Prix issu de ChambreTarif (fallback)
 * @param {number} numberOfGuests - Nombre de personnes
 */
function getRoomPrice(roomNumber, apiPrice, numberOfGuests) {
  const identifier = (roomNumber || "").toUpperCase();
  const guestCount = numberOfGuests || 1;

  if (["TITANIC", "IAVOLOHA", "TOKOTELO"].includes(identifier)) {
    return guestCount >= 3 ? 260000 : 220000;
  }

  if (identifier === "LAVAKA") {
    return guestCount >= 3 ? 180000 : 160000;
  }

  // CAZAVAL et autres → prix de l'API (tarif actif)
  return parseFloat(apiPrice || 0);
}

/**
 * Calcule la durée en nuits entre deux dates.
 */
function calculateNights(dateDebut, dateFin) {
  const start = new Date(dateDebut);
  const end = new Date(dateFin);
  return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
}

async function calculateActivitiesTotal(activities) {
  let total = 0;
  for (const act of activities) {
    const typeActivite = await TypeActivite.findByPk(act.typeActiviteId);
    if (typeActivite) total += parseFloat(typeActivite.prix || 0);
  }
  return total;
}

// Create une nouvelle réservation
// Fonction pour générer un numéro de confirmation unique
const generateConfirmationNumber = () => {
  return "RSV-" + Math.random().toString(36).substr(2, 9).toUpperCase();
};

exports.create = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const data = req.body;

    // LOG 1: Vérifiez les données brutes reçues du frontend
    console.log("ÉTAPE 1: Données reçues du frontend:", data);

    // Validation des données requises
    if (
      !data.clientName ||
      !data.checkIn ||
      !data.checkOut ||
      !data.chambreIds || // Changé de `roomType` et `chambreId` à `chambreIds`
      !Array.isArray(data.chambreIds) || // S'assurer que c'est un tableau
      data.chambreIds.length === 0 // S'assurer que le tableau n'est pas vide
    ) {
      await transaction.rollback();
      return res.status(400).json({
        message:
          "Données requises manquantes (clientName, checkIn, checkOut, chambreIds)",
      });
    }

    let client;
    // 1. Créer un client (logique inchangée)
    if (!data.clientId) {
      console.log("ÉTAPE 2: Création d'un nouveau client...");
      client = await Client.create(
        {
          nom: data.clientName.split(" ")[0] || data.clientName,
          prenom: data.clientName.split(" ").slice(1).join(" ") || "",
          mail: data.clientEmail || null,
          telephone: data.clientPhone || "",
        },
        { transaction }
      );
      console.log("ÉTAPE 2.1: Client créé avec l'ID:", client.id);
    } else if (data.clientId) {
      console.log(
        "ÉTAPE 2: Utilisation d'un client existant avec l'ID:",
        data.clientId
      );
      client = await Client.findOne({
        where: { id: data.clientId },
        transaction,
      });
      if (!client) {
        await transaction.rollback();
        return res.status(404).json({ message: "Client non trouvé" });
      }
    }

    // 4. Générer un numéro de confirmation unique (inchangé)
    const confirmationNumber = generateConfirmationNumber();

    // 5. Créer la réservation SANS `chambre_id`
    console.log("ÉTAPE 3: Création de la réservation principale...");
    const reservation = await Reservation.create(
      {
        client_id: client.id,
        date_debut: data.checkIn,
        date_fin: data.checkOut,
        heure_arrivee: data.checkInTime || "14:00:00",
        heure_depart: data.checkOutTime || "12:00:00",
        number_of_guests: data.numberOfGuests || 1,
        statut: "en_attente",
        source: data.source || "backend",
      },
      { transaction }
    );
    console.log(
      "ÉTAPE 3.1: Réservation principale créée avec l'ID:",
      reservation.id
    );
    console.log("ÉTAPE 4: Association des chambres avec prix_unitaire...");

    const nombreNuits = calculateNights(data.checkIn, data.checkOut);
    const numberOfGuests = data.numberOfGuests || 1;

    // Récupérer les chambres pour avoir leur numéro et le tarif API
    const chambres = await Chambre.findAll({
      where: { id: data.chambreIds },
      include: [
        {
          model: ChambreTarif,
          as: "tarifs",
          where: { actif: true },
          required: false,
          attributes: ["prix"],
        },
      ],
      transaction,
    });

    const chambreLinks = chambres.map((chambre) => {
      const apiPrice = parseFloat(chambre.tarifs?.[0]?.prix || 0);
      const prixUnitaire = getRoomPrice(chambre.number, apiPrice, numberOfGuests);

      return {
        reservation_id: reservation.id,
        chambre_id: chambre.id,
        nombre_nuits: nombreNuits,
        prix_unitaire: prixUnitaire,
        quantite: 1,
      };
    });

    // Calculer le montant total (chambres + activités)
    const roomsTotal = chambreLinks.reduce((sum, link, index) => {
      const chambre = chambres[index];
      const identifier = (chambre.number || "").toUpperCase();

      if (identifier === "CAZAVAL") {
        // Prix par personne → multiplier par le nombre de personnes
        return sum + link.prix_unitaire * link.nombre_nuits * numberOfGuests;
      }

      // TITANIC, TOKOTELO, IAVOLOHA, LAVAKA → prix fixe déjà calculé
      // (double ou triple selon numberOfGuests, déjà dans prix_unitaire)
      return sum + link.prix_unitaire * link.nombre_nuits;
    }, 0);

    const activitiesTotal = data.activities
      ? await calculateActivitiesTotal(data.activities)
      : 0;

    // Mettre à jour la réservation avec le montant total
    await reservation.update(
      { montant_total: roomsTotal + activitiesTotal },
      { transaction }
    );

    await ReservationChambre.bulkCreate(chambreLinks, { transaction });
    console.log("ÉTAPE 4.1: Associations chambres-réservation créées avec prix_unitaire.");
    // ─────────────────────────────────────────────────────────────────────────

    // ÉTAPE 5 : Activités
    if (data.activities && data.activities.length > 0) {
      console.log("ÉTAPE 5: Ajout des activités...");
      const reservationActivites = [];

      for (const activityTypeKey of data.activities) {
        const typeActivite = await TypeActivite.findOne({
          where: { id: activityTypeKey.typeActiviteId },
          transaction,
        });

        if (typeActivite) {
          reservationActivites.push({
            reservation_id: reservation.id,
            type_activite_id: activityTypeKey.typeActiviteId,
          });
        }
      }

      if (reservationActivites.length > 0) {
        await ReservationActivite.bulkCreate(reservationActivites, { transaction });
        console.log("ÉTAPE 5.1: Associations activités créées.");
      }
    }

    // 8. ENVOI D'EMAIL (optionnel, peut être source d'erreur)
    // Si vous suspectez un problème ici, vous pouvez commenter ce bloc pour tester.
    try {
      console.log("ÉTAPE 6: Préparation de l'email...");
      const chambres = await Chambre.findAll({
        where: { id: data.chambreIds },
        attributes: ["id", "number", "type"], // Ne récupérer que le nécessaire
        transaction,
      });

      const html = reservationTemplate({
        client,
        reservation,
        confirmationNumber,
        chambres, // Passer le tableau de chambres
      });

      if (data.source === "site") {
        await sendReservationMail(
          "tradinggasy2@gmail.com",
          "Nouvelle réservation - Tsarasoa",
          html
        );
        if (data.clientEmail) {
          await sendReservationMail(
            data.clientEmail,
            "Confirmation de votre réservation - Tsarasoa",
            html
          );
        }
      }
      console.log("ÉTAPE 6.1: Email envoyé avec succès.");
    } catch (emailError) {
      // Si l'email échoue, on ne veut pas faire échouer toute la réservation.
      // On log l'erreur et on continue.
      console.error(
        "ÉTAPE 6.2: Erreur lors de l'envoi de l'email (la réservation sera tout de même créée):",
        emailError
      );
    }

    // 9. Commit de la transaction (ÉTAPE CRUCIALE)
    console.log("ÉTAPE 7: Validation de la transaction (commit)...");
    await transaction.commit();
    console.log("ÉTAPE 7.1: Transaction validée avec succès !");

    // 10. Récupérer la réservation complète avec les nouvelles relations
    const reservationComplete = await Reservation.findByPk(reservation.id, {
      include: [
        {
          model: Chambre,
          as: "chambres",
        },
        {
          model: ReservationActivite,
          as: "activites",
        },
      ],
    });

    res.status(201).json({
      message: "Réservation créée avec succès",
      reservation: reservationComplete,
      confirmationNumber: confirmationNumber,
    });
  } catch (error) {
    // ÉTAPE CRUCIALE : En cas d'erreur, on annule TOUT
    await transaction.rollback();
    console.error("ERREUR: La transaction a été annulée (rollback).", error);
    res.status(500).json({
      message:
        error.message || "Une erreur est survenue lors de la réservation",
    });
  }
};

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: "andrianina.boss.etech@gmail.com",
    pass: "uwsp beuq wqmb qjwx",
  },
});

async function sendReservationMail(to, subject, htmlContent) {
  try {
    const info = await transporter.sendMail({
      from: `"Tsarasoa Lodge"`,
      to,
      subject,
      html: htmlContent,
    });
    console.log("E-mail envoyé :", info.messageId);
  } catch (error) {
    console.error("Erreur d'envoi :", error);
  }
}

function reservationTemplate({
  client,
  reservation,
  confirmationNumber,
  chambre,
}) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <div style="background-color: #2b3d52; color: #ffffff; padding: 30px 20px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">🔔 Nouvelle Réservation</h1>
            <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">Réservation effectuée depuis le site web</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 30px 20px;">
            <p style="color: #333; font-size: 16px; margin: 0 0 20px 0;">
              Bonjour,
            </p>
            <p style="color: #333; font-size: 16px; margin: 0 0 30px 0;">
              Une nouvelle réservation vient d'être enregistrée sur le site du <b>Tsarasoa Lodge</b>.
            </p>
            
            
            
            <!-- Reservation Details -->
            <div style="margin-bottom: 30px;">
              <h3 style="color: #2b3d52; font-size: 18px; margin: 0 0 15px 0; border-bottom: 2px solid #e0e0e0; padding-bottom: 10px;">
                📋 Détails de la réservation
              </h3>
              
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #666; width: 40%;">
                    <b>Statut</b>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #333;">
                    <span style="background-color: #ffc107; color: #000; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold;">
                      EN ATTENTE
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #666;">
                    <b>Chambre</b>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #333;">
                    ${chambre?.number || `Chambre sans numéro`}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #666;">
                    <b>Date d'arrivée</b>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #333;">
                    ${new Date(reservation.date_debut).toLocaleDateString(
                      "fr-FR",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #666;">
                    <b>Date de départ</b>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #333;">
                    ${new Date(reservation.date_fin).toLocaleDateString(
                      "fr-FR",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; color: #666;">
                    <b>Nombre de personnes</b>
                  </td>
                  <td style="padding: 12px 0; color: #333;">
                    ${reservation.number_of_guests} personne(s)
                  </td>
                </tr>
              </table>
            </div>
            
            <!-- Client Details -->
            <div style="margin-bottom: 30px;">
              <h3 style="color: #2b3d52; font-size: 18px; margin: 0 0 15px 0; border-bottom: 2px solid #e0e0e0; padding-bottom: 10px;">
                👤 Informations client
              </h3>
              
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #666; width: 40%;">
                    <b>Nom complet</b>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #333;">
                    ${client.prenom} ${client.nom}
                  </td>
                </tr>
                ${
                  client.mail
                    ? `
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #666;">
                    <b>Email</b>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #333;">
                    <a href="mailto:${client.mail}" style="color: #2b3d52; text-decoration: none;">${client.mail}</a>
                  </td>
                </tr>
                `
                    : ""
                }
                ${
                  client.telephone
                    ? `
                <tr>
                  <td style="padding: 12px 0; color: #666;">
                    <b>Téléphone</b>
                  </td>
                  <td style="padding: 12px 0; color: #333;">
                    <a href="tel:${client.telephone}" style="color: #2b3d52; text-decoration: none;">${client.telephone}</a>
                  </td>
                </tr>
                `
                    : ""
                }
              </table>
            </div>
            
            <!-- Action Required -->
            <div style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin-bottom: 20px;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                ⚠️ <b>Action requise :</b> Veuillez confirmer ou traiter cette réservation dans le système de gestion.
              </p>
            </div>
            
          </div>
          
          <!-- Footer -->
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
            <p style="margin: 0; color: #666; font-size: 12px;">
              Cet email a été généré automatiquement par le système de réservation du Tsarasoa Lodge
            </p>
            <p style="margin: 10px 0 0 0; color: #999; font-size: 11px;">
              ${new Date().toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          
        </div>
      </body>
    </html>
  `;
}

exports.createActivityReservation = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const data = req.body;
    console.log("les data sont ", data);

    if (!data.clientName || !data.activities || data.activities.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        message: "Données requises manquantes (clientName, activities)",
      });
    }

    let client = new Client();

    // 1. Créer un client
    if (!data.clientId) {
      client = await Client.create(
        {
          nom: data.clientName.split(" ")[0] || data.clientName,
          prenom: data.clientName.split(" ").slice(1).join(" ") || "",
          mail: data.clientEmail || null,
          telephone: data.clientPhone || "",
        },
        { transaction }
      );
    } else if (data.clientId) {
      client = await Client.findOne({
        where: {
          id: data.clientId,
        },
      });
    }

    const confirmationNumber = generateConfirmationNumber();

    const reservation = await Reservation.create(
      {
        client_id: client.id,
        chambre_id: null,
        date_debut: data.dateActivite || new Date().toISOString().split("T")[0],
        date_fin: data.dateActivite || new Date().toISOString().split("T")[0],
        number_of_guests: data.numberOfGuests || 1,
        statut: "en_attente",
        source: "activite_seule",
        created_at: new Date(),
        updated_at: new Date(),
      },
      { transaction }
    );

    if (data.activities && data.activities.length > 0) {
      const reservationActivites = [];
      console.log("test *****************************");

      for (const activityTypeKey of data.activities) {
        // Vérifier que le type d'activité existe
        const typeActivite = await TypeActivite.findOne({
          where: {
            id: activityTypeKey.typeActiviteId,
          },
        });

        console.log(" type ", activityTypeKey.typeActiviteId);
        if (typeActivite) {
          console.log("activity type", typeActivite);
          reservationActivites.push({
            reservation_id: reservation.id,
            type_activite_id: activityTypeKey.typeActiviteId,
          });
        }
      }

      // Créer les associations réservation-activités
      if (reservationActivites.length > 0) {
        await ReservationActivite.bulkCreate(reservationActivites, {
          transaction,
        });
      }
    }

    // Commit de la transaction
    await transaction.commit();

    // Récupérer la réservation complète avec les relations
    const reservationComplete = await Reservation.findByPk(reservation.id, {
      include: [
        {
          model: ReservationActivite,
          as: "activites",
          include: [
            {
              model: TypeActivite,
              as: "typeActivite",
              include: [
                {
                  model: Activite,
                  as: "activite",
                },
              ],
            },
          ],
        },
        {
          model: Client,
          as: "client",
        },
      ],
    });

    res.status(201).json({
      message: "Réservation d'activité créée avec succès",
      reservation: reservationComplete,
      confirmationNumber: confirmationNumber,
    });
  } catch (error) {
    await transaction.rollback();
    console.log(
      "Erreur lors de la création de la réservation d'activité:",
      error
    );
    res.status(500).json({
      message: error.message || "Erreur lors de la réservation d'activité",
    });
  }
};

exports.updateActivityReservation = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { id } = req.params;
    const data = req.body;

    // Vérifier que la réservation existe et est bien une réservation d'activité
    const existingReservation = await Reservation.findOne({
      where: {
        id: id,
        source: "activite_seule",
        chambre_id: null,
      },
      include: [
        {
          model: ReservationActivite,
          as: "activites",
        },
      ],
    });

    if (!existingReservation) {
      await transaction.rollback();
      return res.status(404).json({
        message: "Réservation d'activité non trouvée",
      });
    }

    // Validation des données requises
    if (!data.clientName || !data.activities || data.activities.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        message: "Données requises manquantes (clientName, activities)",
      });
    }

    // 1. Mettre à jour ou créer le client
    let client;
    if (data.clientId && data.clientId !== "undefined") {
      client = await Client.findByPk(data.clientId);
      if (!client) {
        await transaction.rollback();
        return res.status(404).json({ message: "Client non trouvé" });
      }

      // Mettre à jour les informations du client si nécessaire
      if (data.clientName || data.clientEmail || data.clientPhone) {
        const [firstName, ...lastNameParts] = (
          data.clientName || client.nom + " " + client.prenom
        ).split(" ");
        await client.update(
          {
            nom: firstName,
            prenom: lastNameParts.join(" ") || client.prenom,
            mail: data.clientEmail || client.mail,
            telephone: data.clientPhone || client.telephone,
          },
          { transaction }
        );
      }
    } else {
      // Créer un nouveau client
      const [firstName, ...lastNameParts] = data.clientName.split(" ");
      client = await Client.create(
        {
          nom: firstName,
          prenom: lastNameParts.join(" ") || "",
          mail: data.clientEmail || null,
          telephone: data.clientPhone || "",
        },
        { transaction }
      );
    }

    // 2. Mettre à jour la réservation
    await existingReservation.update(
      {
        client_id: client.id,
        date_debut: data.dateActivite || existingReservation.date_debut,
        date_fin: data.dateActivite || existingReservation.date_fin,
        number_of_guests:
          data.numberOfGuests || existingReservation.number_of_guests,
        special_requests: data.specialRequests,
        updated_at: new Date(),
      },
      { transaction }
    );

    // 3. Supprimer les anciennes activités
    await ReservationActivite.destroy({
      where: { reservation_id: id },
      transaction,
    });

    // 4. Créer les nouvelles activités
    const reservationActivites = [];
    for (const activityData of data.activities) {
      const typeActivite = await TypeActivite.findByPk(
        activityData.typeActiviteId
      );
      if (typeActivite) {
        reservationActivites.push({
          reservation_id: id,
          type_activite_id: activityData.typeActiviteId,
        });
      }
    }

    if (reservationActivites.length > 0) {
      await ReservationActivite.bulkCreate(reservationActivites, {
        transaction,
      });
    }

    await transaction.commit();

    // Récupérer la réservation mise à jour
    const updatedReservation = await Reservation.findByPk(id, {
      include: [
        {
          model: ReservationActivite,
          as: "activites",
          include: [
            {
              model: TypeActivite,
              as: "typeActivite",
              include: [
                {
                  model: Activite,
                  as: "activite",
                },
              ],
            },
          ],
        },
        {
          model: Client,
          as: "client",
        },
      ],
    });

    res.status(200).json({
      message: "Réservation d'activité mise à jour avec succès",
      reservation: updatedReservation,
    });
  } catch (error) {
    await transaction.rollback();
    console.log(
      "Erreur lors de la mise à jour de la réservation d'activité:",
      error
    );
    res.status(500).json({
      message:
        error.message ||
        "Erreur lors de la mise à jour de la réservation d'activité",
    });
  }
};

exports.update = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const reservationId = req.params.id;
    const data = req.body;

    const existingReservation = await Reservation.findByPk(reservationId, {
      include: [
        { model: Client, as: "client" },
        { model: Chambre, as: "chambres" },
        {
          model: ReservationActivite,
          as: "activites",
          include: [{ model: TypeActivite, as: "typeActivite" }],
        },
      ],
      transaction,
    });

    if (!existingReservation) {
      await transaction.rollback();
      return res.status(404).json({ message: "Réservation non trouvée" });
    }

    if (
      !data.clientName ||
      !data.checkIn ||
      !data.checkOut ||
      !data.chambreIds ||
      !Array.isArray(data.chambreIds)
    ) {
      await transaction.rollback();
      return res.status(400).json({
        message: "Données requises manquantes ou invalides",
      });
    }

    let client;
    if (data.clientId) {
      client = await Client.findByPk(data.clientId, { transaction });
      if (!client) {
        await transaction.rollback();
        return res.status(404).json({ message: "Client non trouvé" });
      }
      await client.update(
        {
          nom: data.clientName.split(" ")[0] || data.clientName,
          prenom: data.clientName.split(" ").slice(1).join(" ") || "",
          mail: data.clientEmail || client.mail,
          telephone: data.clientPhone || client.telephone,
        },
        { transaction }
      );
    } else {
      client = await Client.create(
        {
          nom: data.clientName.split(" ")[0] || data.clientName,
          prenom: data.clientName.split(" ").slice(1).join(" ") || "",
          mail: data.clientEmail || null,
          telephone: data.clientPhone || "",
        },
        { transaction }
      );
    }

    await existingReservation.update(
      {
        client_id: client.id,
        date_debut: data.checkIn,
        date_fin: data.checkOut,
        heure_arrivee: data.checkInTime || "14:00:00",
        heure_depart: data.checkOutTime || "12:00:00",
        number_of_guests: data.numberOfGuests || 1,
      },
      { transaction }
    );

    // ─── Supprimer les anciennes associations et recréer avec prix_unitaire ──
    await ReservationChambre.destroy({
      where: { reservation_id: reservationId },
      transaction,
    });

    const newChambreIds = data.chambreIds || [];
    if (newChambreIds.length > 0) {
      const nombreNuits = calculateNights(data.checkIn, data.checkOut);
      const numberOfGuests = data.numberOfGuests || 1;

      const chambres = await Chambre.findAll({
        where: { id: newChambreIds },
        include: [
          {
            model: ChambreTarif,
            as: "tarifs",
            where: { actif: true },
            required: false,
            attributes: ["prix"],
          },
        ],
        transaction,
      });

      const newChambreLinks = chambres.map((chambre) => {
        const apiPrice = parseFloat(chambre.tarifs?.[0]?.prix || 0);
        const prixUnitaire = getRoomPrice(chambre.number, apiPrice, numberOfGuests);

        return {
          reservation_id: reservationId,
          chambre_id: chambre.id,
          nombre_nuits: nombreNuits,
          prix_unitaire: prixUnitaire,
          quantite: 1,
        };
      });

      // Calculer le montant total (chambres + activités)
      const roomsTotal = newChambreLinks.reduce((sum, link) => {
        return sum + link.prix_unitaire * link.nombre_nuits;
      }, 0);

      const activitiesTotal = data.activities
        ? await calculateActivitiesTotal(data.activities)
        : 0;

      // Mettre à jour la réservation avec le montant total
      await existingReservation.update(
        { montant_total: roomsTotal + activitiesTotal },
        { transaction }
      );

      await ReservationChambre.bulkCreate(newChambreLinks, { transaction });
    }
    // ─────────────────────────────────────────────────────────────────────────

    await ReservationActivite.destroy({
      where: { reservation_id: reservationId },
      transaction,
    });

    if (data.activities && data.activities.length > 0) {
      const reservationActivites = data.activities.map((act) => ({
        reservation_id: reservationId,
        type_activite_id: act.typeActiviteId,
      }));
      await ReservationActivite.bulkCreate(reservationActivites, { transaction });
    }

    await transaction.commit();

    const updatedReservation = await Reservation.findByPk(reservationId, {
      include: [
        { model: Client, as: "client" },
        {
          model: Chambre,
          as: "chambres",
          include: [
            {
              model: ChambreTarif,
              as: "tarifs",
              where: { actif: true },
              required: false,
            },
          ],
        },
        {
          model: ReservationActivite,
          as: "activites",
          include: [{ model: TypeActivite, as: "typeActivite" }],
        },
      ],
    });

    res.status(200).json({
      message: "Réservation modifiée avec succès",
      reservation: updatedReservation,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la modification de la réservation:", error);
    res.status(500).json({
      message: error.message || "Erreur lors de la modification de la réservation",
    });
  }
};

// Fonction utilitaire pour mapper le statut
function mapStatutForDashboard(statut) {
  const statusMap = {
    confirme: "confirmed",
    en_attente: "pending",
    annulée: "cancelled",
  };
  return statusMap[statut] || "pending";
}

// Get toutes les réservations avec activités
// Get toutes les réservations avec activités
exports.findAll = async (req, res) => {
  try {
    const reservations = await Reservation.findAll({
      include: [
        {
          model: Client,
          attributes: ["id", "nom", "prenom", "mail", "telephone"],
        },
        {
          model: Chambre,
          as: "chambres",
          attributes: ["id", "number", "type"],
          required: false,
          include: [
            {
              model: ChambreTarif,
              as: "tarifs",
              where: { actif: true },
              required: false,
              attributes: ["prix"],
            },
          ],
        },
        {
          model: ReservationActivite,
          as: "activites",
          attributes: ["id", "type_activite_id", "createdAt", "updatedAt"],
          required: false,
          include: [
            {
              model: TypeActivite,
              as: "typeActivite",
              attributes: ["id", "type", "prix"],
              include: [
                {
                  model: Activite,
                  as: "activite",
                  attributes: ["id", "nom", "description"],
                },
              ],
            },
          ],
        },
      ],
      order: [["date_debut", "DESC"]],
    });

    const formatted = reservations.map((r) => {
      const checkIn = new Date(r.date_debut);
      const checkOut = new Date(r.date_fin);
      const dayInMs = 1000 * 60 * 60 * 24;
      const durationDays = Math.max(1, Math.ceil((checkOut - checkIn) / dayInMs));

      const hasRooms = r.chambres && r.chambres.length > 0;

      // ─── Utilisation de getRoomPrice pour le calcul côté findAll ──────────
      const roomTotal = hasRooms
        ? r.chambres.reduce((total, chambre) => {
            const apiPrice = parseFloat(chambre.tarifs?.[0]?.prix || 0);
            const unitPrice = getRoomPrice(chambre.number, apiPrice, r.number_of_guests || 1);
            const identifier = (chambre.number || "").toUpperCase();

            if (identifier === "CAZAVAL") {
              return total + unitPrice * (r.number_of_guests || 1) * durationDays;
            }
            return total + unitPrice * durationDays;
          }, 0)
        : 0;
      // ─────────────────────────────────────────────────────────────────────

      const activitiesTotal =
        r.activites?.reduce((sum, resAct) => {
          return sum + parseFloat(resAct.typeActivite?.prix || 0);
        }, 0) || 0;

      const totalAmount = roomTotal + activitiesTotal;

      const activities =
        r.activites?.map((resAct) => ({
          id: resAct.id.toString(),
          reservationId: r.id.toString(),
          typeActiviteId: resAct.type_activite_id.toString(),
          activityName: resAct.typeActivite?.activite?.nom || "",
          activityType: resAct.typeActivite?.type || "",
          price: parseFloat(resAct.typeActivite?.prix || 0),
          createdAt: resAct.createdAt?.toISOString?.() || null,
          updatedAt: resAct.updatedAt?.toISOString?.() || null,
        })) || [];

      const reservationType = hasRooms
        ? activities.length > 0 ? "chambre_et_activites" : "chambre_seule"
        : "activites_seules";

      const rooms = hasRooms
        ? r.chambres.map((chambre) => ({
            id: chambre.id,
            number: chambre.number,
            type: chambre.type,
            price: parseFloat(chambre.tarifs?.[0]?.prix || 0),
          }))
        : [];

      const baseReservation = {
        id: r.id.toString(),
        confirmationNumber: `${hasRooms ? "RES" : "ACT"}-${r.id.toString().padStart(6, "0")}`,
        clientId: r.client_id.toString(),
        clientName: `${r.client.nom} ${r.client.prenom}`,
        clientEmail: r.client.mail,
        clientPhone: r.client.telephone,
        checkIn: r.date_debut,
        checkOut: r.date_fin,
        checkInTime: r.heure_arrivee,
        checkOutTime: r.heure_depart,
        numberOfGuests: r.number_of_guests || 1,
        totalAmount,
        status: mapStatut(r.statut),
        activities,
        reservationType,
        source: r.source || "standard",
        createdAt: r.createdAt?.toISOString?.() || null,
        updatedAt: r.updatedAt?.toISOString?.() || null,
      };

      return { ...baseReservation, rooms };
    });

    res.status(200).json(formatted);
  } catch (error) {
    console.log("erreur de récupération des réservations", error);
    res.status(500).json({
      message: error.message || "Erreur lors de la récupération des réservations",
    });
  }
};

exports.getDashboardOverview = async (req, res) => {
  try {
    const today = moment().format("YYYY-MM-DD");
    const yesterday = moment().subtract(1, "day").format("YYYY-MM-DD");

    // Statistiques du jour
    const todayStats = await getTodayStats(today, yesterday);

    // Arrivées prochaines
    const upcomingArrivals = await getUpcomingArrivals(today);

    // Alertes et notifications (exemple basique)
    const alerts = await getRecentAlerts();

    res.status(200).json({
      todayStats,
      upcomingArrivals,
      alerts,
    });
  } catch (error) {
    console.log("l'erreur survenue", error);
    res.status(500).json({
      message:
        error.message ||
        "Erreur lors de la récupération des statistiques du dashboard",
    });
  }
};

// Fonction pour obtenir les statistiques du jour
async function getTodayStats(today, yesterday) {
  try {
    // Arrivées aujourd'hui
    const arrivalsToday = await Reservation.count({
      where: {
        date_debut: today,
        statut: {
          [Op.ne]: "annulée",
        },
      },
    });

    // Départs aujourd'hui
    const departuresToday = await Reservation.count({
      where: {
        date_fin: today,
        statut: "confirme",
      },
    });

    // Calcul du taux d'occupation aujourd'hui
    const occupiedRoomsToday = await Reservation.count({
      where: {
        date_debut: {
          [Op.lte]: today,
        },
        date_fin: {
          [Op.gt]: today,
        },
        // statut: 'confirme'
      },
    });

    // Taux d'occupation hier (pour comparaison)
    const occupiedRoomsYesterday = await Reservation.count({
      where: {
        date_debut: {
          [Op.lte]: yesterday,
        },
        date_fin: {
          [Op.gt]: yesterday,
        },
        // statut: 'confirme'
      },
    });

    // Supposons 100 chambres au total (à ajuster selon votre configuration)
    const totalRooms = await Chambre.count();
    const occupancyRate = Math.round((occupiedRoomsToday / totalRooms) * 100);
    const occupancyRateYesterday = Math.round(
      (occupiedRoomsYesterday / totalRooms) * 100
    );
    const occupancyChange = occupancyRate - occupancyRateYesterday;

    // Calcul du revenu du jour (tarif actif)
    // Utiliser une requête SQL brute pour éviter l'erreur GROUP BY
    const todayRevenueRow = await sequelize.query(
      `SELECT COALESCE(SUM(ct.prix), 0) as revenue
       FROM reservations r
       LEFT JOIN reservation_chambres rc ON r.id = rc.reservation_id
       LEFT JOIN chambre_tarifs ct ON rc.chambre_id = ct.chambre_id AND ct.actif = true
       WHERE DATE(r.date_debut) = DATE(:today)
       AND r.statut != 'annulée'`,
      {
        replacements: { today },
        type: sequelize.QueryTypes.SELECT,
      }
    );
    const todayRevenue = parseFloat(todayRevenueRow?.[0]?.revenue || 0);

    return {
      arrivals: arrivalsToday,
      departures: departuresToday,
      occupancy: occupancyRate,
      occupancyChange: occupancyChange,
      revenue: todayRevenue || 0,
    };
  } catch (error) {
    console.log("l'erreur survenue", error);
    throw new Error(
      "Erreur lors du calcul des statistiques du jour: " + error.message
    );
  }
}

// Fonction pour obtenir les arrivées prochaines
async function getUpcomingArrivals(today) {
  try {
    // CORRECTION: Utiliser l'alias "chambres" au pluriel
    const arrivals = await Reservation.findAll({
      where: {
        date_debut: today,
        statut: {
          [Op.ne]: "annulée",
        },
      },
      include: [
        {
          model: Client,
          as: "client",
          attributes: ["id", "nom", "prenom"],
        },
        {
          model: Chambre,
          as: "chambres", // Au pluriel !
          attributes: ["id", "number", "type"],
        },
      ],
      order: [["date_debut", "ASC"]],
      limit: 10,
    });

    return arrivals.map((arrival) => {
      // CORRECTION: Gérer le tableau de chambres
      const roomsInfo = arrival.chambres && arrival.chambres.length > 0
        ? arrival.chambres
            .map((r) => `${r.type} (Ch. ${r.number})`)
            .join(", ")
        : "Pas de chambre";

      return {
        id: arrival.id.toString(),
        clientName: `${arrival.client.nom} ${arrival.client.prenom}`,
        roomType: roomsInfo, // Afficher toutes les chambres
        roomNumber: arrival.chambres?.[0]?.number || "N/A", // Première chambre ou N/A
        checkIn: arrival.heure_arrivee || "14:00",
        guests: arrival.number_of_guests || 1,
        status: mapStatutForDashboard(arrival.statut),
      };
    });
  } catch (error) {
    console.log("l'erreur survenue", error);
    throw new Error(
      "Erreur lors de la récupération des arrivées: " + error.message
    );
  }
}

// Fonction pour obtenir les alertes récentes
async function getRecentAlerts() {
  try {
    const alerts = [];
    const today = moment().format("YYYY-MM-DD");

    // Nouvelles réservations aujourd'hui
    const newReservationsToday = await Reservation.count({
      where: {
        createdAt: {
          [Op.gte]: moment().startOf("day").toDate(),
        },
      },
    });

    if (newReservationsToday > 0) {
      alerts.push({
        id: "new_reservations",
        type: "info",
        message: `${newReservationsToday} nouvelle(s) réservation(s) aujourd'hui`,
        time: "Aujourd'hui",
      });
    }

    // Réservations en attente
    const pendingReservations = await Reservation.count({
      where: {
        statut: "en_attente",
        date_debut: {
          [Op.gte]: today,
        },
      },
    });

    if (pendingReservations > 0) {
      alerts.push({
        id: "pending_reservations",
        type: "warning",
        message: `${pendingReservations} réservation(s) en attente de confirmation`,
        time: "Maintenant",
      });
    }

    // Check-outs récents
    const recentCheckouts = await Reservation.count({
      where: {
        date_fin: today,
        statut: "confirme",
      },
    });

    if (recentCheckouts > 0) {
      alerts.push({
        id: "recent_checkouts",
        type: "success",
        message: `${recentCheckouts} check-out(s) terminé(s) aujourd'hui`,
        time: "Aujourd'hui",
      });
    }

    return alerts.slice(0, 5); // Limiter à 5 alertes max
  } catch (error) {
    console.log("l'erreur survenue", error);
    throw new Error(
      "Erreur lors de la récupération des alertes: " + error.message
    );
  }
}
// Convertit les statuts internes vers les statuts de l'interface
function mapStatut(statut) {
  switch (statut) {
    case "confirme":
      return "confirmed";
    case "en_attente":
      return "pending";
    case "annulée":
      return "cancelled";
    default:
      return "pending";
  }
}

// Get une réservation par son ID
exports.findOne = async (req, res) => {
  const { id } = req.params;

  try {
    const reservation = await Reservation.findByPk(id, {
      include: [
        {
          model: Client,
          attributes: ["nom", "prenom", "email", "telephone"],
        },
        {
          model: Chambre,
          attributes: ["nom_chambre", "type", "prix"],
        },
        {
          model: Prestation,
          attributes: ["type", "description", "prix"],
        },
      ],
    });

    if (!reservation) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    res.status(200).json(reservation);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la récupération de la réservation avec ID=${id}`,
    });
  }
};

// Get les réservations par période
exports.findByDateRange = async (req, res) => {
  const { dateDebut, dateFin } = req.query;

  if (!dateDebut || !dateFin) {
    return res.status(400).json({
      message: "Les dates de début et de fin sont requises",
    });
  }

  try {
    const reservations = await Reservation.findAll({
      where: {
        [Op.or]: [
          {
            date_debut: {
              [Op.between]: [dateDebut, dateFin],
            },
          },
          {
            date_fin: {
              [Op.between]: [dateDebut, dateFin],
            },
          },
          {
            [Op.and]: [
              {
                date_debut: {
                  [Op.lte]: dateDebut,
                },
              },
              {
                date_fin: {
                  [Op.gte]: dateFin,
                },
              },
            ],
          },
        ],
      },
      include: [
        {
          model: Client,
          attributes: ["nom", "prenom"],
        },
        {
          model: Chambre,
          attributes: ["nom_chambre"],
        },
      ],
      order: [["date_debut", "ASC"]],
    });

    res.status(200).json(reservations);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des réservations",
    });
  }
};

// Delete une réservation (set status to cancelled)
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const [updated] = await Reservation.update(
      { statut: "annulée" },
      { where: { id } }
    );

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    res.status(200).json({ message: "Réservation annulée avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de l'annulation de la réservation avec ID=${id}`,
    });
  }
};

// Supprimer définitivement une réservation annulée
exports.permanentDelete = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier que la réservation existe et est annulée
    const reservation = await Reservation.findByPk(id);

    if (!reservation) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    if (reservation.statut !== "annulée") {
      return res.status(400).json({
        message:
          "Seules les réservations annulées peuvent être supprimées définitivement",
      });
    }

    // Supprimer définitivement la réservation
    await Reservation.destroy({ where: { id } });

    res
      .status(200)
      .json({ message: "Réservation supprimée définitivement avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression définitive de la réservation avec ID=${id}`,
    });
  }
};

exports.confirm = async (req, res) => {
  const { id } = req.params;

  try {
    const reservation = await Reservation.findByPk(id);
    const chambreId = reservation.chambre_id;

    if (!reservation) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }
    const [updated] = await Reservation.update(
      { statut: "confirme" },
      { where: { id } }
    );

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    // await Chambre.update({ statut: "occupied" }, { where: { id: chambreId } });

    res.status(200).json({ message: "Réservation annulée avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de l'annulation de la réservation avec ID=${id}`,
    });
  }
};

exports.checkOut = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    // 1. Trouver la réservation avec ses chambres associées
    const reservation = await Reservation.findByPk(id, {
      include: [
        {
          model: Chambre,
          as: "chambres",
          attributes: ["id"],
        },
      ],
      transaction,
    });

    if (!reservation) {
      await transaction.rollback();
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    // if (reservation.statut !== "arrivee") {
    //   await transaction.rollback();
    //   return res
    //     .status(400)
    //     .json({
    //       message:
    //         "Seule une réservation marquée comme 'arrivée' peut être clôturée.",
    //     });
    // }

    // 2. Extraire les IDs des chambres associées
    const chambreIds = reservation.chambres.map((chambre) => chambre.id);

    if (chambreIds.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        message: "Aucune chambre n'est associée à cette réservation.",
      });
    }

    // 3. Mettre à jour le statut de la réservation à "parti"
    // await reservation.update({ statut: "parti" }, { transaction });

    // 4. Mettre à jour le statut de toutes les chambres associées à "available"
    // Vous pourriez aussi utiliser "cleaning" si vous avez cette étape dans votre processus
    await Chambre.update(
      { statut: "available" },
      {
        where: {
          id: {
            [Op.in]: chambreIds,
          },
        },
        transaction,
      }
    );

    // 5. Valider la transaction
    await transaction.commit();

    res.status(200).json({ message: "Départ du client confirmé avec succès" });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors du check-out:", error);
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors du départ de la réservation avec ID=${id}`,
    });
  }
};

exports.checkin = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    // 1. Trouver la réservation avec ses chambres associées
    const reservation = await Reservation.findByPk(id, {
      include: [
        {
          model: Chambre,
          as: "chambres", // Utiliser l'alias de la relation plusieurs-à-plusieurs
          attributes: ["id"], // On a seulement besoin des IDs des chambres
        },
      ],
      transaction,
    });

    if (!reservation) {
      await transaction.rollback();
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    // if (reservation.statut === "arrivee") {
    //   await transaction.rollback();
    //   return res
    //     .status(400)
    //     .json({ message: "Cette réservation est déjà marquée comme arrivée." });
    // }

    if (reservation.statut !== "confirme") {
      await transaction.rollback();
      return res.status(400).json({
        message:
          "Seules les réservations confirmées peuvent être marquées comme arrivées.",
      });
    }

    // 2. Extraire les IDs des chambres associées
    const chambreIds = reservation.chambres.map((chambre) => chambre.id);

    if (chambreIds.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        message: "Aucune chambre n'est associée à cette réservation.",
      });
    }

    // 3. Mettre à jour le statut de la réservation à "arrivee"
    // await reservation.update({ statut: "arrivee" }, { transaction });

    // 4. Mettre à jour le statut de toutes les chambres associées à "occupied"
    await Chambre.update(
      { statut: "occupied" },
      {
        where: {
          id: {
            [Op.in]: chambreIds, // Mettre à jour toutes les chambres dont l'ID est dans ce tableau
          },
        },
        transaction,
      }
    );

    // 5. Valider la transaction
    await transaction.commit();

    res
      .status(200)
      .json({ message: "Arrivée du client confirmée avec succès" });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors du check-in:", error);
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de l'arrivée de la réservation avec ID=${id}`,
    });
  }
};

// Add service à une réservation
exports.addService = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if reservation exists
    const reservation = await Reservation.findByPk(id);

    if (!reservation) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    // Create prestation
    const newPrestation = await Prestation.create({
      reservation_id: id,
      ...req.body,
    });

    res.status(201).json(newPrestation);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de l'ajout du service à la réservation avec ID=${id}`,
    });
  }
};

exports.findByRoom = async (req, res) => {
  const chambreId = req.params.chambreId;

  try {
    const reservations = await Reservation.findAll({
      where: { chambre_id: chambreId },
      include: [
        {
          model: Client,
          attributes: ["nom", "prenom"],
        },
      ],
      order: [["date_debut", "DESC"]],
    });

    const formatted = reservations.map((r) => ({
      id: r.id.toString(),
      clientName: `${r.client.nom} ${r.client.prenom}`,
      checkIn: r.date_debut,
      checkOut: r.date_fin,
      statut: r.statut,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Erreur lors de la récupération des réservations de la chambre",
    });
  }
};

// Fonction utilitaire pour calculer les dates selon la période
const getPeriodDates = (period) => {
  const now = new Date();
  const startDate = new Date();

  switch (period) {
    case "1month":
      startDate.setMonth(now.getMonth() - 1);
      break;
    case "3months":
      startDate.setMonth(now.getMonth() - 3);
      break;
    case "6months":
      startDate.setMonth(now.getMonth() - 6);
      break;
    case "1year":
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      startDate.setMonth(now.getMonth() - 6);
  }

  return { startDate, endDate: now };
};

// Fonction pour calculer le nombre de nuits
// const calculateNights = (dateDebut, dateFin) => {
//   const start = new Date(dateDebut);
//   const end = new Date(dateFin);
//   const diffTime = Math.abs(end - start);
//   return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
// };

// Obtenir les KPI principaux
exports.getKPIs = async (req, res) => {
  try {
    const { period = "6months" } = req.query;
    const { startDate, endDate } = getPeriodDates(period);

    // Obtenir les réservations pour la période courante
    const currentReservations = await Reservation.findAll({
      where: {
        date_debut: {
          [Op.between]: [startDate, endDate],
        },
      },
      include: [
        {
          model: Chambre,
          attributes: ["type"],
          include: [
            {
              model: ChambreTarif,
              as: "tarifs",
              where: { actif: true },
              required: false,
              attributes: ["prix"],
            },
          ],
        },
      ],
    });

    // Obtenir les réservations pour la période précédente (pour comparaison)
    const previousStartDate = new Date(startDate);
    const previousEndDate = new Date(startDate);
    const timeDiff = endDate - startDate;
    previousStartDate.setTime(previousStartDate.getTime() - timeDiff);

    const previousReservations = await Reservation.findAll({
      where: {
        date_debut: {
          [Op.between]: [previousStartDate, previousEndDate],
        },
      },
      include: [
        {
          model: Chambre,
          attributes: ["type"],
          include: [
            {
              model: ChambreTarif,
              as: "tarifs",
              where: { actif: true },
              required: false,
              attributes: ["prix"],
            },
          ],
        },
      ],
    });

    // Calculer le nombre total de chambres (pour le taux d'occupation)
    const totalChambres = await Chambre.count();

    // Calculer les métriques pour la période courante
    const currentConfirmed = currentReservations; //.filter(r => r.statut === 'confirmée');
    const currentCancelled = currentReservations.filter(
      (r) => r.statut === "annulée"
    );

    // Taux d'occupation
    const totalNightsCurrent = currentConfirmed.reduce((sum, r) => {
      return sum + calculateNights(r.date_debut, r.date_fin);
    }, 0);
    const daysBetween = Math.ceil(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );
    const maxPossibleNights = totalChambres * daysBetween;
    const occupationRate = (totalNightsCurrent / maxPossibleNights) * 100;

    // Revenus totaux
    const totalRevenue = currentConfirmed.reduce((sum, r) => {
      const nights = calculateNights(r.date_debut, r.date_fin);
      const price = parseFloat(r.chambre?.tarifs?.[0]?.prix || 0);
      return sum + price * nights;
    }, 0);

    // Durée moyenne de séjour
    const averageStay =
      currentConfirmed.length > 0
        ? totalNightsCurrent / currentConfirmed.length
        : 0;

    // Taux d'annulation
    const cancellationRate =
      currentReservations.length > 0
        ? (currentCancelled.length / currentReservations.length) * 100
        : 0;

    // Calculer les métriques pour la période précédente (pour comparaison)
    const previousConfirmed = previousReservations; //.filter(r => r.statut === 'confirmée');
    const previousCancelled = previousReservations.filter(
      (r) => r.statut === "annulée"
    );

    const totalNightsPrevious = previousConfirmed.reduce((sum, r) => {
      return sum + calculateNights(r.date_debut, r.date_fin);
    }, 0);
    const previousDaysBetween = Math.ceil(
      (previousEndDate - previousStartDate) / (1000 * 60 * 60 * 24)
    );
    const previousMaxPossibleNights = totalChambres * previousDaysBetween;
    const previousOccupationRate =
      (totalNightsPrevious / previousMaxPossibleNights) * 100;

    const previousRevenue = previousConfirmed.reduce((sum, r) => {
      const nights = calculateNights(r.date_debut, r.date_fin);
      const price = parseFloat(r.chambre?.tarifs?.[0]?.prix || 0);
      return sum + price * nights;
    }, 0);

    const previousAverageStay =
      previousConfirmed.length > 0
        ? totalNightsPrevious / previousConfirmed.length
        : 0;

    const previousCancellationRate =
      previousReservations.length > 0
        ? (previousCancelled.length / previousReservations.length) * 100
        : 0;

    // Calculer les changements
    const occupationChange =
      previousOccupationRate > 0
        ? ((occupationRate - previousOccupationRate) / previousOccupationRate) *
          100
        : 0;

    const revenueChange =
      previousRevenue > 0
        ? ((totalRevenue - previousRevenue) / previousRevenue) * 100
        : 0;

    const stayChange = averageStay - previousAverageStay;

    const cancellationChange =
      previousCancellationRate > 0
        ? ((cancellationRate - previousCancellationRate) /
            previousCancellationRate) *
          100
        : 0;

    const kpiData = [
      {
        title: "Taux d'occupation",
        value: `${occupationRate.toFixed(1)}%`,
        change: `${occupationChange >= 0 ? "+" : ""}${occupationChange.toFixed(
          1
        )}%`,
        trend: occupationChange >= 0 ? "up" : "down",
        icon: "Users",
      },
      {
        title: "Revenus totaux",
        value: `Ar ${totalRevenue.toLocaleString()}`,
        change: `${revenueChange >= 0 ? "+" : ""}${revenueChange.toFixed(1)}%`,
        trend: revenueChange >= 0 ? "up" : "down",
        icon: "DollarSign",
      },
      {
        title: "Durée moyenne",
        value: `${averageStay.toFixed(1)} nuits`,
        change: `${stayChange >= 0 ? "+" : ""}${stayChange.toFixed(1)}`,
        trend: stayChange >= 0 ? "up" : "down",
        icon: "Calendar",
      },
      {
        title: "Taux d'annulation",
        value: `${cancellationRate.toFixed(1)}%`,
        change: `${
          cancellationChange >= 0 ? "+" : ""
        }${cancellationChange.toFixed(1)}%`,
        trend: cancellationChange <= 0 ? "up" : "down",
        icon: "TrendingDown",
      },
    ];

    res.status(200).json(kpiData);
  } catch (error) {
    res.status(500).json({
      message: error.message || "Erreur lors de la récupération des KPI",
    });
  }
};

// Obtenir les sources de réservation
exports.getBookingSources = async (req, res) => {
  try {
    const { period = "6months" } = req.query;
    const { startDate, endDate } = getPeriodDates(period);

    const reservations = await Reservation.findAll({
      where: {
        date_debut: {
          [Op.between]: [startDate, endDate],
        },
        //statut: 'confirme'
      },
      attributes: ["source"],
    });

    // Compter les sources
    const sourceCounts = {};
    reservations.forEach((r) => {
      const source = r.source || "Non spécifié";
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });

    const total = reservations.length;

    // Mapper les sources vers les noms français et couleurs
    const sourceMapping = {
      online: { name: "En ligne", color: "#3b82f6" },
      telephone: { name: "Téléphone", color: "#10b981" },
      "walk-in": { name: "Sur place", color: "#f59e0b" },
      partner: { name: "Partenaires", color: "#ef4444" },
      "Non spécifié": { name: "Autres", color: "#6b7280" },
    };

    const sourceData = Object.entries(sourceCounts).map(([source, count]) => {
      const mapping = sourceMapping[source] || {
        name: source,
        color: "#6b7280",
      };
      return {
        name: mapping.name,
        value: total > 0 ? Math.round((count / total) * 100) : 0,
        color: mapping.color,
      };
    });

    res.status(200).json(sourceData);
  } catch (error) {
    res.status(500).json({
      message: error.message || "Erreur lors de la récupération des sources",
    });
  }
};

// Obtenir les top performances
exports.getTopPerformances = async (req, res) => {
  try {
    const { period = "6months" } = req.query;
    const { startDate, endDate } = getPeriodDates(period);

    const reservations = await Reservation.findAll({
      where: {
        date_debut: {
          [Op.between]: [startDate, endDate],
        },
        // statut: 'confirme'
      },
      include: [
        {
          model: Chambre,
          attributes: ["type"],
          include: [
            {
              model: ChambreTarif,
              as: "tarifs",
              where: { actif: true },
              required: false,
              attributes: ["prix"],
            },
          ],
        },
      ],
    });

    // Meilleur mois
    const monthlyOccupation = {};
    reservations.forEach((r) => {
      const month = new Date(r.date_debut).getMonth();
      const monthName = new Date(r.date_debut).toLocaleDateString("fr-FR", {
        month: "long",
      });
      monthlyOccupation[monthName] = (monthlyOccupation[monthName] || 0) + 1;
    });

    const bestMonth =
      Object.entries(monthlyOccupation).length > 0
        ? Object.entries(monthlyOccupation).reduce((a, b) =>
            monthlyOccupation[a[0]] > monthlyOccupation[b[0]] ? a : b
          )
        : ["Aucun", 0];

    // Type de chambre le plus demandé
    const typeCounts = {};
    reservations.forEach((r) => {
      const type = r.chambre.type || "Standard";
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });

    const mostRequestedType =
      Object.entries(typeCounts).length > 0
        ? Object.entries(typeCounts).reduce((a, b) =>
            typeCounts[a[0]] > typeCounts[b[0]] ? a : b
          )
        : ["Aucun", 0];

    // Source principale
    const sourceCounts = {};
    reservations.forEach((r) => {
      const source = r.source || "Non spécifié";
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });

    const mainSource =
      Object.entries(sourceCounts).length > 0
        ? Object.entries(sourceCounts).reduce((a, b) =>
            sourceCounts[a[0]] > sourceCounts[b[0]] ? a : b
          )
        : ["Inconnu", 0];

    // RevPAR moyen (Revenue Per Available Room)
    const totalRevenue = reservations.reduce((sum, r) => {
      const nights = calculateNights(r.date_debut, r.date_fin);
      const price = parseFloat(r.chambre?.tarifs?.[0]?.prix || 0);
      return sum + price * nights;
    }, 0);

    const totalChambres = await Chambre.count();
    const daysBetween = Math.ceil(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );
    const revPAR = totalRevenue / (totalChambres * daysBetween);

    const topPerformances = [
      {
        label: "Meilleur mois",
        value: `${bestMonth[0]} (${Math.round(
          (bestMonth[1] / reservations.length) * 100
        )}%)`,
        color: "green-300",
      },
      {
        label: "Type le plus demandé",
        value: mostRequestedType[0],
        color: "blue-300",
      },
      {
        label: "Source principale",
        value: `${mainSource[0]} (${Math.round(
          (mainSource[1] / reservations.length) * 100
        )}%)`,
        color: "purple-300",
      },
      {
        label: "RevPAR moyen",
        value: `${revPAR.toFixed(0)} Ar`,
        color: "yellow-300",
      },
    ];

    res.status(200).json(topPerformances);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || "Erreur lors de la récupération des performances",
    });
  }
};

// Obtenir toutes les statistiques en une seule requête
exports.getAllStatistics = async (req, res) => {
  try {
    const { period = "6months" } = req.query;

    // Utiliser les fonctions existantes
    const kpiPromise = new Promise((resolve, reject) => {
      const mockRes = {
        status: () => ({ json: resolve }),
        json: reject,
      };
      exports.getKPIs({ query: { period } }, mockRes);
    });

    const sourcesPromise = new Promise((resolve, reject) => {
      const mockRes = {
        status: () => ({ json: resolve }),
        json: reject,
      };
      exports.getBookingSources({ query: { period } }, mockRes);
    });

    const performancesPromise = new Promise((resolve, reject) => {
      const mockRes = {
        status: () => ({ json: resolve }),
        json: reject,
      };
      exports.getTopPerformances({ query: { period } }, mockRes);
    });

    const [kpiResponse, sourceResponse, performanceResponse] =
      await Promise.all([kpiPromise, sourcesPromise, performancesPromise]);

    // CORRECTION : Extraire les tableaux des objets de réponse
    const kpiData = kpiResponse.data || [];
    const sourceData = sourceResponse.data || [];
    const topPerformances = performanceResponse.data || [];

    // Générer des insights automatiques
    const insights = [];

    // Analyser les tendances KPI
    const occupationTrend = kpiData.find(
      (k) => k.title === "Taux d'occupation"
    );
    if (occupationTrend && parseFloat(occupationTrend.change) > 5) {
      insights.push({
        type: "positive",
        title: "Tendance positive",
        description: `L'occupation augmente de ${occupationTrend.change} ce trimestre`,
        icon: "TrendingUp",
        color: "green",
      });
    }

    // Analyser les sources
    const onlineSource = sourceData.find((s) => s.name === "En ligne");
    if (onlineSource && onlineSource.value > 40) {
      insights.push({
        type: "opportunity",
        title: "Canal performant",
        description: `Les réservations en ligne représentent ${onlineSource.value}% du total`,
        icon: "Users",
        color: "blue",
      });
    }

    // Insight saisonnalité (exemple)
    insights.push({
      type: "seasonal",
      title: "Saisonnalité",
      description: "Pic d'activité prévu en juillet-août",
      icon: "Calendar",
      color: "yellow",
    });

    const statistics = {
      kpiData,
      sourceData,
      topPerformances,
      insights,
    };

    res.status(200).json(statistics);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || "Erreur lors de la récupération des statistiques",
    });
  }
};

// Créer une nouvelle activité avec ses types
exports.createActivite = async (req, res) => {
  try {
    const { name, description, types } = req.body;

    // Validation des données
    if (!name || !types || !Array.isArray(types) || types.length === 0) {
      return res.status(400).json({
        error: "Le nom de l'activité et au moins un type sont requis",
      });
    }

    // Créer l'activité
    const activite = await Activite.create({
      nom: name,
      description: description || null,
    });

    // Créer les types d'activité
    const typesData = types.map((type) => ({
      activite_id: activite.id,
      type: type.name,
      prix: type.estimatedPrice,
    }));

    const createdTypes = await TypeActivite.bulkCreate(typesData);

    // Récupérer l'activité avec ses types
    const result = await Activite.findByPk(activite.id, {
      include: [
        {
          model: TypeActivite,
          as: "types",
        },
      ],
    });

    res.status(201).json({
      message: "Activité créée avec succès",
      data: formatActivityResponse(result),
    });
  } catch (error) {
    console.error("Erreur lors de la création de l'activité:", error);
    res.status(500).json({
      error: "Erreur serveur lors de la création de l'activité",
    });
  }
};

// Récupérer toutes les activités
exports.findAllActivite = async (req, res) => {
  try {
    const activites = await Activite.findAll({
      include: [
        {
          model: TypeActivite,
          as: "types",
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const formattedActivites = activites.map((activite) =>
      formatActivityResponse(activite)
    );

    res.status(200).json({
      message: "Activités récupérées avec succès",
      data: formattedActivites,
      count: formattedActivites.length,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des activités:", error);
    res.status(500).json({
      error: "Erreur serveur lors de la récupération des activités",
    });
  }
};

// Récupérer une activité par ID
exports.findOneActivite = async (req, res) => {
  try {
    const { id } = req.params;
    try {
      // Récupérer la réservation avec les infos client et chambre
      const reservation = await Reservation.findByPk(id, {
        include: [
          { model: Client, as: "client" },
          { model: Chambre, as: "chambre" },
        ],
      });
      if (!reservation) {
        return res
          .status(404)
          .json({ message: `Réservation avec ID=${id} non trouvée` });
      }
      await reservation.update({ statut: "confirme", updated_at: new Date() });

      // Générer le contenu du mail
      const confirmationNumber =
        reservation.confirmationNumber || `RSV-${reservation.id}`;
      const html = reservationTemplate({
        client: reservation.client,
        reservation,
        confirmationNumber,
        chambre: reservation.chambre,
      });

      // Envoyer l'email à tradinggasy2@gmail.com
      await sendReservationMail(
        "tradinggasy2@gmail.com",
        "Confirmation de réservation Tsarasoa Lodge",
        html
      );

      res.status(200).json({
        message: "Réservation confirmée et email envoyé",
        reservation,
      });
    } catch (error) {
      console.error("Erreur lors de la confirmation de la réservation:", error);
      res.status(500).json({
        message:
          error.message ||
          `Une erreur est survenue lors de la confirmation de la réservation avec ID=${id}`,
      });
    }
    await sendReservationMail(
      "tradinggasy2@gmail.com",
      "Confirmation de réservation Tsarasoa Lodge",
      html
    );

    res.status(200).json({
      message: "Réservation confirmée et email envoyé",
      reservation,
    });

    res.status(200).json({
      message: "Activité récupérée avec succès",
      data: formatActivityResponse(activite),
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'activité:", error);
    res.status(500).json({
      error: "Erreur serveur lors de la récupération de l'activité",
    });
  }
};

// Mettre à jour une activité
exports.updateActivite = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, description, types } = req.body;

    // Vérifier si l'activité existe
    const activite = await Activite.findByPk(id);
    if (!activite) {
      return res.status(404).json({
        error: "Activité non trouvée",
      });
    }

    // Mettre à jour l'activité
    await activite.update({
      nom: name || activite.nom,
      description:
        description !== undefined ? description : activite.description,
    });

    // Si des types sont fournis, les mettre à jour
    if (types && Array.isArray(types)) {
      // Supprimer les anciens types
      await TypeActivite.destroy({
        where: { activite_id: id },
      });

      // Créer les nouveaux types
      const typesData = types.map((type) => ({
        activite_id: id,
        type: type.name,
        duree: type.duration || "2-3h",
        prix: type.estimatedPrice,
      }));

      await TypeActivite.bulkCreate(typesData);
    }

    // Récupérer l'activité mise à jour
    const updatedActivite = await Activite.findByPk(id, {
      include: [
        {
          model: TypeActivite,
          as: "types",
        },
      ],
    });

    res.status(200).json({
      message: "Activité mise à jour avec succès",
      data: formatActivityResponse(updatedActivite),
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'activité:", error);
    res.status(500).json({
      error: "Erreur serveur lors de la mise à jour de l'activité",
    });
  }
};

// Supprimer une activité
exports.deleteActivite = async (req, res) => {
  try {
    const id = req.params.id;

    // Vérifier si l'activité existe
    const activite = await Activite.findByPk(id);
    if (!activite) {
      return res.status(404).json({
        error: "Activité non trouvée",
      });
    }

    // Supprimer l'activité (les types seront supprimés automatiquement grâce à onDelete: CASCADE)
    await activite.destroy();

    res.status(200).json({
      message: "Activité supprimée avec succès",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de l'activité:", error);
    res.status(500).json({
      error: "Erreur serveur lors de la suppression de l'activité",
    });
  }
};

// Fonction utilitaire pour formater la réponse
function formatActivityResponse(activite) {
  return {
    id: activite.id.toString(),
    name: activite.nom,
    description: activite.description,
    types: activite.types
      ? activite.types.map((type) => ({
          id: type.id.toString(),
          name: type.type,
          estimatedPrice: parseFloat(type.prix),
        }))
      : [],
    createdAt: activite.createdAt.toISOString(),
    updatedAt: activite.updatedAt.toISOString(),
  };
}

// Obtenir les statistiques des réservations du mois
exports.getMonthlyStats = async (req, res) => {
  try {
    const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
    const endOfMonth = moment().endOf("month").format("YYYY-MM-DD");
    const startOfPreviousMonth = moment()
      .subtract(1, "month")
      .startOf("month")
      .format("YYYY-MM-DD");
    const endOfPreviousMonth = moment()
      .subtract(1, "month")
      .endOf("month")
      .format("YYYY-MM-DD");

    // Réservations ce mois-ci
    const currentMonthCount = await Reservation.count({
      where: {
        createdAt: {
          // Utiliser createdAt pour compter les nouvelles réservations
          [Op.between]: [startOfMonth, endOfMonth],
        },
        statut: {
          [Op.ne]: "annulée",
        },
      },
    });

    // Réservations le mois précédent
    const previousMonthCount = await Reservation.count({
      where: {
        createdAt: {
          [Op.between]: [startOfPreviousMonth, endOfPreviousMonth],
        },
        statut: {
          [Op.ne]: "annulée",
        },
      },
    });

    // Calculer la tendance
    let trend = 0;
    if (previousMonthCount > 0) {
      trend =
        ((currentMonthCount - previousMonthCount) / previousMonthCount) * 100;
    } else if (currentMonthCount > 0) {
      trend = 100; // Si pas de réservations le mois précédent mais il y en a ce mois
    }

    res.status(200).json({
      total: currentMonthCount,
      trend: Math.round(trend * 10) / 10, // Arrondir à 1 décimale
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des stats mensuelles:",
      error
    );
    res.status(500).json({
      message:
        error.message || "Erreur lors de la récupération des statistiques",
    });
  }
};
