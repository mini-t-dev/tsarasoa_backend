const db = require("../models");
const Reservation = db.reservations;
const Chambre = db.chambres;
const Client = db.clients;
const Prestation = db.prestations;
const { Op } = db.Sequelize;

// Create une nouvelle réservation
exports.create = async (req, res) => {
  try {
    // Check if client exists
    const client = await Client.findByPk(req.body.client_id);
    if (!client) {
      return res
        .status(404)
        .json({ message: `Client avec ID=${req.body.client_id} non trouvé` });
    }

    // Check if room exists
    const chambre = await Chambre.findByPk(req.body.chambre_id);
    if (!chambre) {
      return res
        .status(404)
        .json({
          message: `Chambre avec ID=${req.body.chambre_id} non trouvée`,
        });
    }

    // Check if room is available for the date range
    const existingReservations = await Reservation.findAll({
      where: {
        chambre_id: req.body.chambre_id,
        statut: {
          [Op.ne]: "annulée",
        },
        [Op.or]: [
          {
            date_debut: {
              [Op.between]: [req.body.date_debut, req.body.date_fin],
            },
          },
          {
            date_fin: {
              [Op.between]: [req.body.date_debut, req.body.date_fin],
            },
          },
          {
            [Op.and]: [
              {
                date_debut: {
                  [Op.lte]: req.body.date_debut,
                },
              },
              {
                date_fin: {
                  [Op.gte]: req.body.date_fin,
                },
              },
            ],
          },
        ],
      },
    });

    if (existingReservations.length > 0) {
      return res
        .status(400)
        .json({ message: "La chambre est déjà réservée pour cette période" });
    }

    // Create reservation
    const newReservation = await Reservation.create(req.body);

    res.status(201).json(newReservation);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création de la réservation",
    });
  }
};

// Get toutes les réservations
exports.findAll = async (req, res) => {
  try {
    const reservations = await Reservation.findAll({
      include: [
        {
          model: Client,
          attributes: ["nom", "prenom", "email", "telephone"],
        },
        {
          model: Chambre,
          attributes: ["nom_chambre", "type", "prix"],
        },
      ],
      order: [["date_debut", "DESC"]],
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

// Update une réservation
exports.update = async (req, res) => {
  const { id } = req.params;

  try {
    const reservation = await Reservation.findByPk(id);

    if (!reservation) {
      return res
        .status(404)
        .json({ message: `Réservation avec ID=${id} non trouvée` });
    }

    // If changing room or dates, check availability
    if (
      (req.body.chambre_id && req.body.chambre_id != reservation.chambre_id) ||
      (req.body.date_debut && req.body.date_debut != reservation.date_debut) ||
      (req.body.date_fin && req.body.date_fin != reservation.date_fin)
    ) {
      const chambreId = req.body.chambre_id || reservation.chambre_id;
      const dateDebut = req.body.date_debut || reservation.date_debut;
      const dateFin = req.body.date_fin || reservation.date_fin;

      const existingReservations = await Reservation.findAll({
        where: {
          id: { [Op.ne]: id },
          chambre_id: chambreId,
          statut: {
            [Op.ne]: "annulée",
          },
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
      });

      if (existingReservations.length > 0) {
        return res
          .status(400)
          .json({ message: "La chambre est déjà réservée pour cette période" });
      }
    }

    const [updated] = await Reservation.update(req.body, {
      where: { id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({
          message: `Impossible de mettre à jour la réservation avec ID=${id}`,
        });
    }

    res.status(200).json({ message: "Réservation mise à jour avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de la réservation avec ID=${id}`,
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

exports.recentReservation = async (req, res) => {
  try {
    const recentReserv = await Reservation.findAll({
      order: [["createdAt", "DESC"]],
      limit: 10,
    });

    return res.status(200).json(recentReserv);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error });
  }
};
