const db = require("../models");
const Client = db.clients;
const Reservation = db.reservations;
const Chambre = db.chambres;
const ChambreTarif = db.ChambreTarif;
const TypeActivite = db.TypeActivite;
const ReservationActivite = db.ReservationActivite;
const Activite = db.Activite;
const Facture = db.factures;
const { col } = db.Sequelize;

// Créer un nouveau client
exports.create = async (req, res) => {
  try {
    const newClient = await Client.create(req.body);
    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création du client",
    });
  }
};

// Get tous les clients
exports.findAll = async (req, res) => {
  try {
    // Récupérer tous les clients avec leurs réservations et chambres associées
    const clients = await Client.findAll({
      include: [
        {
          model: Reservation,
          as: "reservations",
          include: [
            {
              model: Chambre,
              as: "chambres", // CORRECTION 1 : Utiliser l'alias 'chambres' (pluriel)
              attributes: ["id", "number", "type"], // Récupérer aussi le numéro et le type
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
              include: [
                {
                  model: TypeActivite,
                  as: "typeActivite",
                  attributes: ["id", "type", "prix"],
                  include: [
                    {
                      model: Activite,
                      as: "activite",
                      attributes: ["id", "nom"],
                    },
                  ],
                },
              ],
            },
          ],
          attributes: ["id", "date_debut", "date_fin", "statut"],
        },
      ],
    });

    // Transformer les données selon l'interface Client
    const formattedClients = clients.map((client) => {
      const clientData = client.toJSON();

      // Construire l'historique des séjours
      const stayHistory =
        clientData.reservations?.map((reservation) => {
          const checkIn = new Date(reservation.date_debut);
          const checkOut = new Date(reservation.date_fin);
          const timeDiff = checkOut.getTime() - checkIn.getTime();
          const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)); // nombre de jours

          // CORRECTION 2 : Gérer le cas où il y a plusieurs chambres
          // Calculer le prix total en additionnant le prix de toutes les chambres
          const roomsTotal = (reservation.chambres || []).reduce(
            (sum, chambre) => {
              const pricePerDay = parseFloat(chambre?.tarifs?.[0]?.prix || "0");
              return (
                sum + pricePerDay * (isFinite(days) && days > 0 ? days : 0)
              );
            },
            0
          );

          const activitiesTotal = (reservation.activites || []).reduce(
            (sum, resAct) => {
              const price = parseFloat(resAct?.typeActivite?.prix || 0);
              return sum + (isNaN(price) ? 0 : price);
            },
            0
          );

          const total = roomsTotal + activitiesTotal;

          // CORRECTION 3 : Créer une chaîne de caractères pour les types de chambres
          const roomTypes = (reservation.chambres || [])
            .map((chambre) => `Ch. ${chambre.number} (${chambre.type})`)
            .join(", ");

          const roomType =
            roomTypes ||
            (reservation.activites?.[0]?.typeActivite?.activite?.nom
              ? `Activités: ${reservation.activites[0].typeActivite.activite.nom}`
              : "Activités");

          return {
            reservationId: reservation.id.toString(),
            checkIn: reservation.date_debut,
            checkOut: reservation.date_fin,
            roomType,
            totalAmount: total,
          };
        }) || [];

      // Calculer les statistiques
      const totalStays = stayHistory.length;
      const totalSpent = stayHistory.reduce(
        (sum, stay) => sum + stay.totalAmount,
        0
      );
      const vipStatus = totalStays >= 5 || totalSpent >= 1000;

      return {
        id: clientData.id.toString(),
        firstName: clientData.prenom,
        lastName: clientData.nom,
        email: clientData.mail,
        phone: clientData.telephone,
        stayHistory: stayHistory,
        totalStays: totalStays,
        totalSpent: totalSpent,
        vipStatus: vipStatus,
        createdAt: clientData.createdAt || new Date().toISOString(),
      };
    });

    res.status(200).json(formattedClients);
  } catch (error) {
    console.error("Erreur lors de la récupération des clients:", error);
    res.status(500).json({ message: error.message });
  }
};

// Rechercher des clients par nom, email ou téléphone
exports.search = async (req, res) => {
  const { term } = req.query;

  if (!term) {
    return res.status(400).json({ message: "Terme de recherche requis" });
  }

  try {
    const clients = await Client.findAll({
      where: {
        [db.Sequelize.Op.or]: [
          {
            nom: {
              [db.Sequelize.Op.like]: `%${term}%`,
            },
          },
          {
            prenom: {
              [db.Sequelize.Op.like]: `%${term}%`,
            },
          },
          {
            email: {
              [db.Sequelize.Op.like]: `%${term}%`,
            },
          },
          {
            telephone: {
              [db.Sequelize.Op.like]: `%${term}%`,
            },
          },
        ],
      },
    });

    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la recherche des clients",
    });
  }
};

// Get un client par son ID
exports.findOne = async (req, res) => {
  const { id } = req.params;

  try {
    const client = await Client.findByPk(id);

    if (!client) {
      return res
        .status(404)
        .json({ message: `Client avec ID=${id} non trouvé` });
    }

    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la récupération du client avec ID=${id}`,
    });
  }
};

// Update un client
exports.update = async (req, res) => {
  const { id } = req.params;

  try {
    const [updated] = await Client.update(req.body, {
      where: { id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Client avec ID=${id} non trouvé` });
    }

    res.status(200).json({ message: "Client mis à jour avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour du client avec ID=${id}`,
    });
  }
};

// Delete un client
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier s'il y a des réservations actives pour ce client
    const activeReservations = await Reservation.findAll({
      where: {
        client_id: id,
        statut: ['en_attente', 'confirmee', 'en_cours'] // Réservations actives
      }
    });

    if (activeReservations.length > 0) {
      return res.status(400).json({
        message: `Impossible de supprimer ce client. Il a ${activeReservations.length} réservation(s) active(s). Veuillez d'abord annuler les réservations avant de supprimer ce client.`,
        activeReservations: activeReservations.length
      });
    }

    // Vérifier s'il y a des factures impayées
    const unpaidInvoices = await Facture.findAll({
      where: {
        client_id: id,
        statut: 'en_attente'
      }
    }) || [];

    if (unpaidInvoices.length > 0) {
      return res.status(400).json({
        message: `Attention : Ce client a ${unpaidInvoices.length} facture(s) en attente. Veuillez traiter ces factures avant de supprimer ce client.`,
        unpaidInvoices: unpaidInvoices.length
      });
    }

    // Supprimer le client
    const deleted = await Client.destroy({
      where: { id },
    });

    if (deleted === 0) {
      return res
        .status(404)
        .json({ message: `Client avec ID=${id} non trouvé` });
    }

    res.status(200).json({ 
      message: "Client supprimé avec succès",
      deletedClientId: id
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression du client avec ID=${id}`,
    });
  }
};
