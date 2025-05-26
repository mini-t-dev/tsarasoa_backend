const db = require('../models');
const Employe = db.employes;
const Pointage = db.pointages;
const Conge = db.conges;
const Avance = db.avances;
const BulletinPaie = db.bulletinsPaies;

// Créer un nouvel employé
exports.createEmploye = async (req, res) => {
  try {
    const employe = await Employe.create(req.body);
    res.status(201).json(employe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get tous les employés
exports.getAllEmployes = async (req, res) => {
  try {
    const employes = await Employe.findAll();
    res.json(employes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get un employé par son ID
exports.getEmployeById = async (req, res) => {
  try {
    const employe = await Employe.findByPk(req.params.id);
    if (!employe) {
      return res.status(404).json({ message: 'Employé non trouvé' });
    }
    res.json(employe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update un employé
exports.updateEmploye = async (req, res) => {
  try {
    const employe = await Employe.findByPk(req.params.id);
    if (!employe) {
      return res.status(404).json({ message: 'Employé non trouvé' });
    }
    await employe.update(req.body);
    res.json(employe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Créer un nouveau pointage
exports.createPointage = async (req, res) => {
  try {
    const pointage = await Pointage.create(req.body);
    res.status(201).json(pointage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get les pointages par employé
exports.getPointagesByEmploye = async (req, res) => {
  try {
    const pointages = await Pointage.findAll({
      where: { employe_id: req.params.employeId },
      order: [['date_pointage', 'DESC']]
    });
    res.json(pointages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Créer un nouveau congé
exports.createConge = async (req, res) => {
  try {
    const conge = await Conge.create(req.body);
    res.status(201).json(conge);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get les congés par employé
exports.getCongesByEmploye = async (req, res) => {
  try {
    const conges = await Conge.findAll({
      where: { employe_id: req.params.employeId },
      order: [['date_debut', 'DESC']]
    });
    res.json(conges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update un congé
exports.updateConge = async (req, res) => {
  try {
    const conge = await Conge.findByPk(req.params.id);
    if (!conge) {
      return res.status(404).json({ message: 'Congé non trouvé' });
    }
    await conge.update(req.body);
    res.json(conge);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Créer une nouvelle avance
exports.createAvance = async (req, res) => {
  try {
    const avance = await Avance.create(req.body);
    res.status(201).json(avance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get les avances par employé
exports.getAvancesByEmploye = async (req, res) => {
  try {
    const avances = await Avance.findAll({
      where: { employe_id: req.params.employeId },
      order: [['date_avance', 'DESC']]
    });
    res.json(avances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Payroll Controllers
exports.createBulletinPaie = async (req, res) => {
  try {
    const bulletin = await BulletinPaie.create(req.body);
    res.status(201).json(bulletin);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getBulletinsByEmploye = async (req, res) => {
  try {
    const bulletins = await BulletinPaie.findAll({
      where: { employe_id: req.params.employeId },
      order: [['date_emission', 'DESC']]
    });
    res.json(bulletins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBulletinPaie = async (req, res) => {
  try {
    const bulletin = await BulletinPaie.findByPk(req.params.id);
    if (!bulletin) {
      return res.status(404).json({ message: 'Bulletin non trouvé' });
    }
    await bulletin.update(req.body);
    res.json(bulletin);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Additional HR Reports
exports.getEmployeStats = async (req, res) => {
  try {
    const employeId = req.params.employeId;
    const { mois, annee } = req.query;

    const pointages = await Pointage.findAll({
      where: {
        employe_id: employeId,
        date_pointage: {
          [db.Sequelize.Op.and]: [
            db.Sequelize.where(db.Sequelize.fn('MONTH', db.Sequelize.col('date_pointage')), mois),
            db.Sequelize.where(db.Sequelize.fn('YEAR', db.Sequelize.col('date_pointage')), annee)
          ]
        }
      }
    });

    const conges = await Conge.findAll({
      where: {
        employe_id: employeId,
        date_debut: {
          [db.Sequelize.Op.and]: [
            db.Sequelize.where(db.Sequelize.fn('MONTH', db.Sequelize.col('date_debut')), mois),
            db.Sequelize.where(db.Sequelize.fn('YEAR', db.Sequelize.col('date_debut')), annee)
          ]
        }
      }
    });

    const avances = await Avance.findAll({
      where: {
        employe_id: employeId,
        date_avance: {
          [db.Sequelize.Op.and]: [
            db.Sequelize.where(db.Sequelize.fn('MONTH', db.Sequelize.col('date_avance')), mois),
            db.Sequelize.where(db.Sequelize.fn('YEAR', db.Sequelize.col('date_avance')), annee)
          ]
        }
      }
    });

    res.json({
      pointages,
      conges,
      avances
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 