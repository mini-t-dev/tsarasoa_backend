const db = require('../models');
const Prestation = db.prestations;

// Create une nouvelle prestation
exports.createPrestation = async (req, res) => {
  try {
    const prestation = await Prestation.create(req.body);
    res.status(201).json(prestation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get toutes les prestations
exports.getAllPrestations = async (req, res) => {
  try {
    const prestations = await Prestation.findAll({
      include: [{
        model: db.reservations,
        as: 'reservation',
        include: [{
          model: db.clients,
          as: 'client'
        }]
      }]
    });
    res.json(prestations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get les prestations par réservation
exports.getPrestationsByReservation = async (req, res) => {
  try {
    const prestations = await Prestation.findAll({
      where: { reservation_id: req.params.reservationId },
      include: [{
        model: db.reservations,
        as: 'reservation',
        include: [{
          model: db.clients,
          as: 'client'
        }]
      }]
    });
    res.json(prestations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get les prestations par type
exports.getPrestationsByType = async (req, res) => {
  try {
    const prestations = await Prestation.findAll({
      where: { type: req.params.type },
      include: [{
        model: db.reservations,
        as: 'reservation',
        include: [{
          model: db.clients,
          as: 'client'
        }]
      }]
    });
    res.json(prestations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update une prestation
exports.updatePrestation = async (req, res) => {
  try {
    const prestation = await Prestation.findByPk(req.params.id);
    if (!prestation) {
      return res.status(404).json({ message: 'Prestation non trouvée' });
    }
    await prestation.update(req.body);
    res.json(prestation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete une prestation
exports.deletePrestation = async (req, res) => {
  try {
    const prestation = await Prestation.findByPk(req.params.id);
    if (!prestation) {
      return res.status(404).json({ message: 'Prestation non trouvée' });
    }
    await prestation.destroy();
    res.json({ message: 'Prestation supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get les statistiques des prestations
exports.getPrestationsStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const prestations = await Prestation.findAll({
      where: {
        '$reservation.date_debut$': {
          [db.Sequelize.Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: db.reservations,
        as: 'reservation'
      }]
    });

    const stats = prestations.reduce((acc, prestation) => {
      const type = prestation.type;
      if (!acc[type]) {
        acc[type] = {
          count: 0,
          total: 0
        };
      }
      acc[type].count++;
      acc[type].total += parseFloat(prestation.prix);
      return acc;
    }, {});

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 