const db = require('../models');
const Employe = db.employes;
const Pointage = db.pointages;
const Conge = db.conges;
const Avance = db.avances;
const BulletinPaie = db.bulletinsPaies;
const {Op} = db.Sequelize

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

exports.deleteEmploye = async (req, res) => {
  try {
    const employe = await Employe.findByPk(req.params.id);
    if (!employe) {
      return res.status(404).json({ message: 'Employé non trouvé' });
    }
    
    await employe.destroy();
    res.status(200).json({ message: 'Employé supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get tous les employés avec leurs pointages
exports.getEmployesWithTodayPointage = async (req, res) => {
  try {
    // Obtenir la date d'aujourd'hui au format YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    
    const employes = await Employe.findAll({
      include: [{
        model: Pointage,
        where: {
          date: today
        },
        required: false, // LEFT JOIN - inclut les employés même s'ils n'ont pas de pointage aujourd'hui
        attributes: ['id', 'date', 'heure_arrivee', 'heure_depart', 'commentaire']
      }],
      where: {
        statut: 'actif'
      },
      order: [['nom', 'ASC'], ['prenom', 'ASC']]
    });

    // Transformer les données pour ajouter les paramètres arrived et departed
    const employesWithStatus = employes.map(employe => {
      const employeData = employe.toJSON();
      
      // Si l'employé a des pointages aujourd'hui
      if (employeData.pointages && employeData.pointages.length > 0) {
        employeData.pointages = employeData.pointages.map(pointage => ({
          ...pointage,
          arrived: pointage.heure_arrivee !== null,
          departed: pointage.heure_depart !== null
        }));
      } else {
        employeData.pointages = [{
          id: null,
          date: today,
          heure_arrivee: null,
          heure_depart: null,
          commentaire: null,
          arrived: false,
          departed: false
        }];
      }
      
      return employeData;
    });

    res.json(employesWithStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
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

// Mettre à jour un pointage
exports.updatePointage = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const pointage = await Pointage.findByPk(id);
    if (!pointage) {
      return res.status(404).json({ message: 'Pointage non trouvé' });
    }

    await pointage.update(updateData);
    res.json(pointage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllPointages = async (req, res) => {
  try {
    const pointages = await Pointage.findAll({
      include: [{
        model: Employe,
        as: 'employe',
        attributes: ['id', 'nom', 'prenom', 'poste']
      }],
      order: [['date', 'DESC'], ['heure_arrivee', 'DESC']]
    });

    const formattedPointages = pointages.map(pointage => ({
      id: pointage.id,
      employe: {
        id: pointage.employe.id,
        nom: pointage.employe.nom,
        prenom: pointage.employe.prenom,
        poste: pointage.employe.poste
      },
      date: pointage.date,
      heure_arrivee: pointage.heure_arrivee,
      heure_depart: pointage.heure_depart,
      status: pointage.heure_arrivee ? 'present' : 'absent'
    }));

    res.json(formattedPointages);

  } catch (error) {
    console.error('Erreur lors de la récupération des pointages:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des pointages',
      error: error.message 
    });
  }
};

// Statistiques de présence pour aujourd'hui
exports.getPresenceStatistics = async (req, res) => {
  try {
    const today = new Date();
    const todayDate = today.toISOString().split('T')[0]; // Format YYYY-MM-DD
    
    // Récupérer le nombre total d'employés actifs
    const totalEmployes = await Employe.count({
      where: {
        statut: 'actif'
      }
    });

    // Récupérer tous les pointages d'aujourd'hui
    const pointagesAujourdhui = await Pointage.findAll({
      where: {
        date: todayDate
      },
      include: [{
        model: Employe,
        as: 'employe',
        attributes: ['id', 'nom', 'prenom', 'poste']
      }]
    });

    // Calculer les statistiques
    const presents = pointagesAujourdhui.filter(p => p.heure_arrivee !== null);
    const nombrePresents = presents.length;
    
    // Compter les retards (arrivée après 8h00)
    const retards = presents.filter(p => {
      if (!p.heure_arrivee) return false;
      const heureArrivee = p.heure_arrivee.split(':');
      const heures = parseInt(heureArrivee[0]);
      const minutes = parseInt(heureArrivee[1]);
      // Retard si arrivée après 8h00
      return heures > 8 || (heures === 8 && minutes > 0);
    });
    const nombreRetards = retards.length;

    // Calculer les absences
    const nombreAbsents = totalEmployes - nombrePresents;
    
    // Calculer le pourcentage de présence
    const pourcentagePresence = totalEmployes > 0 ? 
      Math.round((nombrePresents / totalEmployes) * 100) : 0;

    // Préparer la réponse
    const statistiques = {
      date: todayDate,
      total_employes: totalEmployes,
      presences: {
        nombre: nombrePresents,
        pourcentage: pourcentagePresence,
        format: `${nombrePresents}/${totalEmployes}`
      },
      retards: {
        nombre: nombreRetards,
        pourcentage: nombrePresents > 0 ? 
          Math.round((nombreRetards / nombrePresents) * 100) : 0
      },
      absences: {
        nombre: nombreAbsents,
        pourcentage: totalEmployes > 0 ? 
          Math.round((nombreAbsents / totalEmployes) * 100) : 0
      },
      details: {
        employes_presents: presents.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee,
          heure_depart: p.heure_depart,
          est_en_retard: retards.some(r => r.id === p.id)
        })),
        employes_en_retard: retards.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee
        }))
      }
    };

    res.json(statistiques);

  } catch (error) {
    console.error('Erreur lors du calcul des statistiques:', error);
    res.status(500).json({ 
      message: 'Erreur lors du calcul des statistiques de présence',
      error: error.message 
    });
  }
};

// Statistiques de présence pour une date spécifique
exports.getPresenceStatisticsByDate = async (req, res) => {
  try {
    const { date } = req.params; // Format YYYY-MM-DD
    
    // Validation de la date
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ 
        message: 'Format de date invalide. Utilisez YYYY-MM-DD' 
      });
    }

    // Récupérer le nombre total d'employés actifs
    const totalEmployes = await Employe.count({
      where: {
        // Ajoutez ici vos conditions pour les employés actifs si nécessaire
      }
    });

    // Récupérer tous les pointages pour la date donnée
    const pointagesDate = await Pointage.findAll({
      where: {
        date: date
      },
      include: [{
        model: Employe,
        as: 'employe',
        attributes: ['id', 'nom', 'prenom', 'poste']
      }]
    });

    // Calculer les statistiques (même logique que pour aujourd'hui)
    const presents = pointagesDate.filter(p => p.heure_arrivee !== null);
    const nombrePresents = presents.length;
    
    const retards = presents.filter(p => {
      if (!p.heure_arrivee) return false;
      const heureArrivee = p.heure_arrivee.split(':');
      const heures = parseInt(heureArrivee[0]);
      const minutes = parseInt(heureArrivee[1]);
      return heures > 8 || (heures === 8 && minutes > 0);
    });
    const nombreRetards = retards.length;

    const nombreAbsents = totalEmployes - nombrePresents;
    const pourcentagePresence = totalEmployes > 0 ? 
      Math.round((nombrePresents / totalEmployes) * 100) : 0;

    const statistiques = {
      date: date,
      total_employes: totalEmployes,
      presences: {
        nombre: nombrePresents,
        pourcentage: pourcentagePresence,
        format: `${nombrePresents}/${totalEmployes}`
      },
      retards: {
        nombre: nombreRetards,
        pourcentage: nombrePresents > 0 ? 
          Math.round((nombreRetards / nombrePresents) * 100) : 0
      },
      absences: {
        nombre: nombreAbsents,
        pourcentage: totalEmployes > 0 ? 
          Math.round((nombreAbsents / totalEmployes) * 100) : 0
      },
      details: {
        employes_presents: presents.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee,
          heure_depart: p.heure_depart,
          est_en_retard: retards.some(r => r.id === p.id)
        })),
        employes_en_retard: retards.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee
        }))
      }
    };

    res.json(statistiques);

  } catch (error) {
    console.error('Erreur lors du calcul des statistiques:', error);
    res.status(500).json({ 
      message: 'Erreur lors du calcul des statistiques de présence',
      error: error.message 
    });
  }
};



// Créer un nouveau congé
exports.createConge = async (req, res) => {
  try {
    const { employe_id, date_debut, date_fin, type, commentaire } = req.body;

    // Validation des dates
    const startDate = new Date(date_debut);
    const endDate = new Date(date_fin);
    const today = new Date();

    if (startDate < today) {
      return res.status(400).json({ 
        message: "La date de début ne peut pas être antérieure à aujourd'hui" 
      });
    }

    if (endDate <= startDate) {
      return res.status(400).json({ 
        message: "La date de fin doit être postérieure à la date de début" 
      });
    }

    // Vérifier les chevauchements de congés
    const overlappingLeaves = await Conge.findAll({
      where: {
        employe_id,
        statut: { [Op.in]: ['en_attente', 'approuve'] },
        [Op.or]: [
          {
            date_debut: { [Op.between]: [startDate, endDate] }
          },
          {
            date_fin: { [Op.between]: [startDate, endDate] }
          },
          {
            [Op.and]: [
              { date_debut: { [Op.lte]: startDate } },
              { date_fin: { [Op.gte]: endDate } }
            ]
          }
        ]
      }
    });

    if (overlappingLeaves.length > 0) {
      return res.status(400).json({ 
        message: "Il existe déjà un congé sur cette période" 
      });
    }

    const conge = await Conge.create({
      employe_id,
      date_debut: startDate,
      date_fin: endDate,
      type,
      commentaire,
      statut: 'en_attente'
    });

    // Récupérer le congé avec les informations de l'employé
    const congeWithEmployee = await Conge.findByPk(conge.id, {
      include: [{
        model: Employe,
        as: 'employe'
      }]
    });

    res.status(201).json(congeWithEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Obtenir tous les congés avec filtres
exports.getAllConges = async (req, res) => {
  try {
    const { statut, type, employe_id, date_debut, date_fin } = req.query;
    const where = {};

    if (statut) where.statut = statut;
    if (type) where.type = type;
    if (employe_id) where.employe_id = employe_id;

    if (date_debut && date_fin) {
      where.date_debut = {
        [Op.between]: [new Date(date_debut), new Date(date_fin)]
      };
    }

    const conges = await Conge.findAll({
      where,
      include: [{
        model: Employe,
        as: 'employe'
      }],
      order: [['created_at', 'DESC']]
    });

    res.json({
      data: conges,
      message: 'Liste des congés récupérée avec succès'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un congé par ID
exports.getCongeById = async (req, res) => {
  try {
    const conge = await Conge.findByPk(req.params.id, {
      include: [{
        model: Employe,
        as: 'employe'
      }]
    });

    if (!conge) {
      return res.status(404).json({ message: 'Congé non trouvé' });
    }

    res.json(conge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les congés par employé
exports.getCongesByEmploye = async (req, res) => {
  try {
    const conges = await Conge.findAll({
      where: { employe_id: req.params.employeId },
      include: [{
        model: Employe,
        as: 'employe'
      }],
      order: [['date_debut', 'DESC']]
    });
    res.json(conges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approuver un congé
exports.approveConge = async (req, res) => {
  try {
    const conge = await Conge.findByPk(req.params.id);
    
    if (!conge) {
      return res.status(404).json({ message: 'Congé non trouvé' });
    }

    if (conge.statut !== 'en_attente') {
      return res.status(400).json({ 
        message: 'Seuls les congés en attente peuvent être approuvés' 
      });
    }

    await conge.update({ statut: 'approuve' });
    
    const updatedConge = await Conge.findByPk(req.params.id, {
      include: [{
        model: Employe,
        as: 'employe'
      }]
    });

    res.json(updatedConge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Refuser un congé
exports.rejectConge = async (req, res) => {
  try {
    const { motif_refus } = req.body;
    const conge = await Conge.findByPk(req.params.id);
    
    if (!conge) {
      return res.status(404).json({ message: 'Congé non trouvé' });
    }

    if (conge.statut !== 'en_attente') {
      return res.status(400).json({ 
        message: 'Seuls les congés en attente peuvent être refusés' 
      });
    }

    await conge.update({ 
      statut: 'refuse',
      commentaire: motif_refus ? `${conge.commentaire ? conge.commentaire + ' - ' : ''}Motif de refus: ${motif_refus}` : conge.commentaire
    });
    
    const updatedConge = await Conge.findByPk(req.params.id, {
      include: [{
        model: Employe,
        as: 'employe'
      }]
    });

    res.json(updatedConge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour un congé
exports.updateConge = async (req, res) => {
  try {
    const conge = await Conge.findByPk(req.params.id);
    
    if (!conge) {
      return res.status(404).json({ message: 'Congé non trouvé' });
    }

    // Seuls les congés en attente peuvent être modifiés
    if (conge.statut !== 'en_attente') {
      return res.status(400).json({ 
        message: 'Seuls les congés en attente peuvent être modifiés' 
      });
    }

    await conge.update(req.body);
    
    const updatedConge = await Conge.findByPk(req.params.id, {
      include: [{
        model: Employe,
        as: 'employe'
      }]
    });

    res.json(updatedConge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Supprimer un congé
exports.deleteConge = async (req, res) => {
  try {
    const conge = await Conge.findByPk(req.params.id);
    
    if (!conge) {
      return res.status(404).json({ message: 'Congé non trouvé' });
    }

    // Seuls les congés en attente ou refusés peuvent être supprimés
    if (conge.statut === 'approuve') {
      return res.status(400).json({ 
        message: 'Les congés approuvés ne peuvent pas être supprimés' 
      });
    }

    await conge.destroy();
    res.json({ message: 'Congé supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Statistiques des congés
exports.getCongeStats = async (req, res) => {
  try {
    console.log("test +++++++++++++++++++++")
    const stats = await Conge.findAll({
      attributes: [
        'statut',
        [Conge.sequelize.fn('COUNT', Conge.sequelize.col('id')), 'count']
      ],
      group: ['statut']
    });

    const typeStats = await Conge.findAll({
      attributes: [
        'type',
        [Conge.sequelize.fn('COUNT', Conge.sequelize.col('id')), 'count']
      ],
      group: ['type']
    });

    res.json({
      byStatus: stats,
      byType: typeStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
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