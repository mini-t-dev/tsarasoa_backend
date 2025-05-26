const db = require('../models');
const Buanderie = db.buanderie;

exports.createBuanderie = async (req, res) => {
  try {
    const buanderie = await Buanderie.create(req.body);
    res.status(201).json(buanderie);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllBuanderies = async (req, res) => {
  try {
    const buanderies = await Buanderie.findAll({
      include: [{
        model: db.chambres,
        as: 'chambre'
      }]
    });
    res.json(buanderies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBuanderieById = async (req, res) => {
  try {
    const buanderie = await Buanderie.findByPk(req.params.id, {
      include: [{
        model: db.chambres,
        as: 'chambre'
      }]
    });
    if (!buanderie) {
      return res.status(404).json({ message: 'Service non trouvé' });
    }
    res.json(buanderie);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBuanderie = async (req, res) => {
  try {
    const buanderie = await Buanderie.findByPk(req.params.id);
    if (!buanderie) {
      return res.status(404).json({ message: 'Service non trouvé' });
    }
    await buanderie.update(req.body);
    res.json(buanderie);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteBuanderie = async (req, res) => {
  try {
    const buanderie = await Buanderie.findByPk(req.params.id);
    if (!buanderie) {
      return res.status(404).json({ message: 'Service non trouvé' });
    }
    await buanderie.destroy();
    res.json({ message: 'Service supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get les services de buanderie par période
exports.getBuanderiesByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const buanderies = await Buanderie.findAll({
      where: {
        date_prevue: {
          [db.Sequelize.Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: db.chambres,
        as: 'chambre'
      }]
    });
    res.json(buanderies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get les services de buanderie par statut
exports.getBuanderiesByStatus = async (req, res) => {
  try {
    const { statut } = req.query;
    const buanderies = await Buanderie.findAll({
      where: { statut },
      include: [{
        model: db.chambres,
        as: 'chambre'
      }]
    });
    res.json(buanderies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 