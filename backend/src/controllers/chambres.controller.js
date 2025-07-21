const db = require("../models");
const Chambre = db.chambres;
const Reservation = db.reservations;

// Créer une nouvelle chambre
exports.create = async (req, res) => {
  try {
    const newChambre = await Chambre.create(req.body);
    res.status(201).json(newChambre);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création de la chambre",
    });
  }
};

// Récupérer toutes les chambres
exports.findAll = async (req, res) => {
  try {
    const chambres = await Chambre.findAll();
    res.status(200).json(chambres);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des chambres",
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

    // Ajouter la condition pour ne retourner que les chambres avec le statut 'disponible'
    whereCondition.statut = "disponible";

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
    const chambre = await Chambre.findByPk(id);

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
    const [updated] = await Chambre.update(req.body, {
      where: { id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Chambre avec ID=${id} non trouvée` });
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
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression de la chambre avec ID=${id}`,
    });
  }
};

// ///============================/// //

exports.findChamberOccupied = async (req, res) => {
  try {
    const chambreStatus = ["occupé", "disponible", "maintenance"];

    const countChambreStatus = {};

    for (const status of chambreStatus) {
      const count = await Chambre.count({
        where: { statut: status },
      });
      countChambreStatus[status] = count;
    }

    const totalNumberChamber = await Chambre.count();

    return res.status(200).json({
      total: totalNumberChamber,
      par_statut: countChambreStatus,
    });
  } catch (error) {
    console.log("Erreur findChamberOccupied:", error);
    return res.status(500).json({ error: error.message });
  }
};
