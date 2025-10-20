const db = require("../models");
const Chambre = db.chambres;
const ChambreTarif = db.ChambreTarif;
const { Op } = db.Sequelize;
const { col } = db.Sequelize;
const Reservation = db.reservations;

// Créer une nouvelle chambre
exports.create = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const newChambre = await Chambre.create({
      number: req.body.number,
      type: req.body.type,
      capacity: req.body.capacity,
      statut: req.body.statut,
      description: req.body.description,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });

    // Créer des tarifs de saison si fournis
    if (req.body.high_season_price || req.body.low_season_price) {
      const tarifs = [];
      if (req.body.high_season_price) {
        tarifs.push({
          chambre_id: newChambre.id,
          saison: "high",
          prix: req.body.high_season_price,
          actif: req.body.active_season === "high",
        });
      }
      if (req.body.low_season_price) {
        tarifs.push({
          chambre_id: newChambre.id,
          saison: "low",
          prix: req.body.low_season_price,
          actif: req.body.active_season === "low",
        });
      }
      if (tarifs.length > 0) {
        await ChambreTarif.bulkCreate(tarifs, { updateOnDuplicate: ["prix"] });
      }
    }

    res.status(201).json(newChambre);
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      message: error.message || "Erreur lors de la création de la chambre",
    });
  }
};
// Récupérer toutes les chambres
exports.findAll = async (req, res) => {
  try {
    const chambres = await Chambre.findAll({ include: [{ model: ChambreTarif, as: "tarifs" }] });
    res.status(200).json(chambres);
  } catch (error) {
    console.error("Erreur lors de la récupération des chambres :", error)
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des chambres",
    });
  }
};

exports.findChambresLibres = async (req, res) => {
  try {
    const { dateDebut, dateFin, reservationId } = req.body;

    console.log({ test: req.query, body: req.body });

    // Validation des paramètres
    if (!dateDebut || !dateFin) {
      return res.status(400).json({
        message: "Les paramètres dateDebut et dateFin sont requis",
      });
    }

    // Validation du format des dates
    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);

    if (isNaN(debut.getTime()) || isNaN(fin.getTime())) {
      return res.status(400).json({
        message: "Format de date invalide. Utilisez le format YYYY-MM-DD",
      });
    }

    if (debut >= fin) {
      return res.status(400).json({
        message: "La date de début doit être antérieure à la date de fin",
      });
    }

    // Construire la condition WHERE pour exclure la réservation en cours de modification
    const whereCondition = {
      statut: {
        [Op.in]: ["confirme", "en_attente"], // Exclure les réservations annulées
      },
      [Op.or]: [
        // Réservation commence pendant la période
        {
          date_debut: {
            [Op.between]: [dateDebut, dateFin],
          },
        },
        // Réservation finit pendant la période
        {
          date_fin: {
            [Op.between]: [dateDebut, dateFin],
          },
        },
        // Réservation englobe complètement la période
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
    };

    // Si on modifie une réservation existante, l'exclure de la recherche
    if (reservationId) {
      whereCondition.id = {
        [Op.ne]: reservationId,
      };
    }

    // Trouver les chambres qui ont des réservations qui se chevauchent avec la période demandée
    const chambresOccupees = await Reservation.findAll({
      attributes: ["chambre_id"],
      where: whereCondition,
      group: ["chambre_id"],
      raw: true,
    });

    // Extraire les IDs des chambres occupées
    const chambresOccupeesIds = chambresOccupees.map(
      (reservation) => reservation.chambre_id
    );

    // Trouver toutes les chambres disponibles (non occupées et statut 'available')
    const chambresLibres = await Chambre.findAll({
      attributes: [
        "id",
        "number",
        "type",
        "capacity",
        [col("tarifs.prix"), "price"],
      ],
      where: {
        id: {
          [Op.notIn]:
            chambresOccupeesIds.length > 0 ? chambresOccupeesIds : [0], // [0] pour éviter une liste vide
        },
        // statut: 'available'
      },
      include: [
        {
          model: ChambreTarif,
          as: "tarifs",
          where: { actif: true },
          required: false,
          attributes: [],
        },
      ],
      order: [["number", "ASC"]],
    });

    res.status(200).json({
      success: true,
      dateDebut,
      dateFin,
      reservationId: reservationId || null, // Pour debug
      nombreChambresLibres: chambresLibres.length,
      chambres: chambresLibres,
    });
  } catch (error) {
    console.error("Erreur lors de la recherche des chambres libres:", error);
    res.status(500).json({
      success: false,
      message:
        error.message ||
        "Une erreur est survenue lors de la recherche des chambres libres",
    });
  }
};

// Récupérer les chambres disponibles pour une période donnée
exports.findAvailable = async (req, res) => {
  const { dateDebut, dateFin } = req.query;

  if (!dateDebut || !dateFin) {
    return res.status(400).json({
      message: "Les dates de début et de fin sont requises",
    });
  }

  try {
    // Trouver les chambres qui ne sont pas réservées pour la période donnée
    const reservedRooms = await Reservation.findAll({
      attributes: ["chambre_id"],
      where: {
        [db.Sequelize.Op.or]: [
          {
            date_debut: {
              [db.Sequelize.Op.between]: [dateDebut, dateFin],
            },
          },
          {
            date_fin: {
              [db.Sequelize.Op.between]: [dateDebut, dateFin],
            },
          },
          {
            [db.Sequelize.Op.and]: [
              {
                date_debut: {
                  [db.Sequelize.Op.lte]: dateDebut,
                },
              },
              {
                date_fin: {
                  [db.Sequelize.Op.gte]: dateFin,
                },
              },
            ],
          },
        ],
        statut: {
          [db.Sequelize.Op.ne]: "annulée",
        },
      },
    });

    const reservedRoomIds = reservedRooms.map(
      (reservation) => reservation.chambre_id
    );

    let whereCondition = {};
    if (reservedRoomIds.length > 0) {
      whereCondition = {
        id: {
          [db.Sequelize.Op.notIn]: reservedRoomIds,
        },
      };
    }

    const availableRooms = await Chambre.findAll({
      where: whereCondition,
    });

    res.status(200).json(availableRooms);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la recherche des chambres disponibles",
    });
  }
};

// Récupérer une chambre par son ID
exports.findOne = async (req, res) => {
  const { id } = req.params;

  try {
    const chambre = await Chambre.findByPk(id, { include: [{ model: ChambreTarif, as: "tarifs" }] });

    if (!chambre) {
      return res
        .status(404)
        .json({ message: `Chambre avec ID=${id} non trouvée` });
    }

    res.status(200).json(chambre);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la récupération de la chambre avec ID=${id}`,
    });
  }
};

// Mettre à jour une chambre
exports.update = async (req, res) => {
  const { id } = req.params;

  try {
    const [updated] = await Chambre.update(
      { ...req.body, image: req.file ? `/uploads/${req.file.filename}` : null },
      {
        where: { id },
      }
    );

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Chambre avec ID=${id} non trouvée` });
    }

    // Mettre à jour/Créer tarifs de saison si fournis
    if (req.body.high_season_price || req.body.low_season_price) {
      const operations = [];
      if (req.body.high_season_price) {
        operations.push(
          ChambreTarif.upsert({
            chambre_id: Number(id),
            saison: "high",
            prix: req.body.high_season_price,
            actif: req.body.active_season === "high",
          })
        );
      }
      if (req.body.low_season_price) {
        operations.push(
          ChambreTarif.upsert({
            chambre_id: Number(id),
            saison: "low",
            prix: req.body.low_season_price,
            actif: req.body.active_season === "low",
          })
        );
      }
      if (operations.length > 0) {
        await Promise.all(operations);
      }
    }

    res.status(200).json({ message: "Chambre mise à jour avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de la chambre avec ID=${id}`,
    });
  }
};

// Supprimer une chambre
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier d'abord si la chambre existe
    const chambre = await Chambre.findByPk(id);
    if (!chambre) {
      return res
        .status(404)
        .json({ message: `Chambre avec ID=${id} non trouvée` });
    }

    // Vérifier s'il y a des réservations liées
    const reservations = await db.Reservation.count({
      where: { chambre_id: id }
    });

    if (reservations > 0) {
      return res.status(409).json({
        message: `Impossible de supprimer cette chambre car elle est liée à ${reservations} réservation(s). Veuillez d'abord supprimer les réservations associées.`
      });
    }

    // Vérifier s'il y a des tarifs liés
    const tarifs = await db.ChambreTarif.count({
      where: { chambre_id: id }
    });

    if (tarifs > 0) {
      return res.status(409).json({
        message: `Impossible de supprimer cette chambre car elle est liée à ${tarifs} tarif(s). Veuillez d'abord supprimer les tarifs associés.`
      });
    }

    const deleted = await Chambre.destroy({
      where: { id },
    });

    if (deleted === 0) {
      return res
        .status(404)
        .json({ message: `Chambre avec ID=${id} non trouvée` });
    }

    res.status(200).json({ message: "Chambre supprimée avec succès" });
  } catch (error) {
    console.error("Erreur lors de la suppression de la chambre:", error);
    
    // Gestion des erreurs de contraintes de clés étrangères
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        message: "Impossible de supprimer cette chambre car elle est liée à d'autres données (réservations, tarifs, etc.)."
      });
    }
    
    // Gestion des erreurs de contraintes de validation
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        message: "Données invalides pour la suppression de la chambre."
      });
    }

    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression de la chambre avec ID=${id}`,
    });
  }
};

exports.setOccupation = async (req, res) => {
  try {
    const { id } = req.params;
    const { occupation } = req.body;

    if (!id || !occupation) {
      return res.status(400).json({
        message: "Les paramètres id et occupation sont requis",
      });
    }

    const chambre = await Chambre.findByPk(id);

    if (!chambre) {
      return res.status(404).json({
        message: "Chambre non trouvée",
      });
    }

    await chambre.update({
      statut: occupation ? "available" : "disponible",
    });

    res.status(200).json({
      message: "Chambre mise à jour avec succès",
      data: chambre,
    });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de la chambre avec ID=${id}`,
    });
  }
};
