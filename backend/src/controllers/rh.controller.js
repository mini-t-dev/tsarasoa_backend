const db = require("../models");
const { getIo } = require("../config/socket");
const Employe = db.employes;
const Pointage = db.pointages;
const Conge = db.conges;
const Avance = db.avances;
const { Op } = db.Sequelize;
const { getDashboardNotifications } = require("./dashboard.controller");
const {
  notifierNouvelEmploye,
  notifierDemandeCongeEnAttente,
} = require("../service/notification.service");

// Créer un nouvel employé
exports.createEmploye = async (req, res) => {
  try {
    console.log(req.body);
    const employe = await Employe.create(req.body);
    const nouvelleNotification = await notifierNouvelEmploye(employe);
    console.log(
      "eefjgevfjeghfjheafgefehzgvfahefahzefazhef" + nouvelleNotification
    );
    // const dashboardData = await getDashboardNotifications();
    const io = getIo();
    io.emit("notification", nouvelleNotification);
    res.status(201).json(employe);
  } catch (error) {
    console.log(error);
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
      return res.status(404).json({ message: "Employé non trouvé" });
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
      return res.status(404).json({ message: "Employé non trouvé" });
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
      return res.status(404).json({ message: "Employé non trouvé" });
    }

    await employe.destroy();
    res.status(200).json({ message: "Employé supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get tous les employés avec leurs pointages
exports.getEmployesWithTodayPointage = async (req, res) => {
  try {
    // Obtenir la date d'aujourd'hui au format YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];

    const employes = await Employe.findAll({
      include: [
        {
          model: Pointage,
          where: {
            date: today,
          },
          required: false,
          attributes: [
            "id",
            "date",
            "heure_arrivee",
            "heure_depart",
            "commentaire",
          ],
        },
      ],
      order: [
        ["nom", "ASC"],
        ["prenom", "ASC"],
      ],
    });

    // Transformer les données pour ajouter les paramètres arrived et departed
    const employesWithStatus = employes.map((employe) => {
      const employeData = employe.toJSON();

      // Si l'employé a des pointages aujourd'hui
      if (employeData.pointages && employeData.pointages.length > 0) {
        employeData.pointages = employeData.pointages.map((pointage) => ({
          ...pointage,
          arrived: pointage.heure_arrivee !== null,
          departed: pointage.heure_depart !== null,
        }));
      } else {
        employeData.pointages = [
          {
            id: null,
            date: today,
            heure_arrivee: null,
            heure_depart: null,
            commentaire: null,
            arrived: false,
            departed: false,
          },
        ];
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
    //io.emit("notification", dashboardData.notifications);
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
      order: [["date_pointage", "DESC"]],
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
      return res.status(404).json({ message: "Pointage non trouvé" });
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
      include: [
        {
          model: Employe,
          as: "employe",
          attributes: ["id", "nom", "prenom", "poste"],
        },
      ],
      order: [
        ["date", "DESC"],
        ["heure_arrivee", "DESC"],
      ],
    });

    const formattedPointages = pointages.map((pointage) => ({
      id: pointage.id,
      employe: {
        id: pointage.employe.id,
        nom: pointage.employe.nom,
        prenom: pointage.employe.prenom,
        poste: pointage.employe.poste,
      },
      date: pointage.date,
      heure_arrivee: pointage.heure_arrivee,
      heure_depart: pointage.heure_depart,
      status: pointage.heure_arrivee ? "present" : "absent",
    }));

    res.json(formattedPointages);
  } catch (error) {
    console.error("Erreur lors de la récupération des pointages:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération des pointages",
      error: error.message,
    });
  }
};

// Fonction utilitaire pour calculer la durée du retard
function calculateRetardDuration(heureNormale, heureReelle) {
  const [hN, mN, sN] = heureNormale.split(':').map(Number);
  const [hR, mR, sR] = heureReelle.split(':').map(Number);
  
  const minutesNormale = hN * 60 + mN;
  const minutesReelle = hR * 60 + mR;
  const differenceMinutes = minutesReelle - minutesNormale;
  
  if (differenceMinutes <= 0) return null;
  
  const heures = Math.floor(differenceMinutes / 60);
  const minutes = differenceMinutes % 60;
  
  if (heures > 0) {
    return `${heures}h${minutes > 0 ? minutes + 'min' : ''}`;
  }
  return `${minutes}min`;
}

// Statistiques de présence pour aujourd'hui
exports.getPresenceStatistics = async (req, res) => {
  try {
    const today = new Date();
    const todayDate = today.toISOString().split("T")[0];

    const totalEmployes = await Employe.count({
      where: { statut: "actif" }
    });

    const pointagesAujourdhui = await Pointage.findAll({
      where: { date: todayDate },
      include: [
        {
          model: Employe,
          as: "employe",
          attributes: ["id", "nom", "prenom", "poste", "heure_arrivee_normale"]
        }
      ]
    });

    const presents = pointagesAujourdhui.filter(p => p.heure_arrivee !== null);
    const nombrePresents = presents.length;

    // Calculer les retards en utilisant l'heure personnalisée de chaque employé
    const retards = presents.filter(p => {
      if (!p.heure_arrivee || !p.employe.heure_arrivee_normale) return false;
      
      // Comparer l'heure d'arrivée réelle avec l'heure normale
      return p.heure_arrivee > p.employe.heure_arrivee_normale;
    });
    
    const nombreRetards = retards.length;
    const nombreAbsents = totalEmployes - nombrePresents;
    const pourcentagePresence = totalEmployes > 0
      ? Math.round((nombrePresents / totalEmployes) * 100)
      : 0;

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
        pourcentage: nombrePresents > 0
          ? Math.round((nombreRetards / nombrePresents) * 100)
          : 0
      },
      absences: {
        nombre: nombreAbsents,
        pourcentage: totalEmployes > 0
          ? Math.round((nombreAbsents / totalEmployes) * 100)
          : 0
      },
      details: {
        employes_presents: presents.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee,
          heure_arrivee_normale: p.employe.heure_arrivee_normale,
          heure_depart: p.heure_depart,
          est_en_retard: p.heure_arrivee > p.employe.heure_arrivee_normale,
          duree_retard: p.heure_arrivee > p.employe.heure_arrivee_normale
            ? calculateRetardDuration(p.employe.heure_arrivee_normale, p.heure_arrivee)
            : null
        })),
        employes_en_retard: retards.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee,
          heure_attendue: p.employe.heure_arrivee_normale,
          duree_retard: calculateRetardDuration(p.employe.heure_arrivee_normale, p.heure_arrivee)
        }))
      }
    };

    res.json(statistiques);
  } catch (error) {
    console.error("Erreur lors du calcul des statistiques:", error);
    res.status(500).json({
      message: "Erreur lors du calcul des statistiques de présence",
      error: error.message
    });
  }
};


// Faire de même pour getPresenceStatisticsByDate
exports.getPresenceStatisticsByDate = async (req, res) => {
  try {
    const { date } = req.params;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        message: "Format de date invalide. Utilisez YYYY-MM-DD"
      });
    }

    const totalEmployes = await Employe.count({
      where: { statut: "actif" }
    });

    const pointagesDate = await Pointage.findAll({
      where: { date: date },
      include: [
        {
          model: Employe,
          as: "employe",
          attributes: ["id", "nom", "prenom", "poste", "heure_arrivee_normale"]
        }
      ]
    });

    const presents = pointagesDate.filter(p => p.heure_arrivee !== null);
    const nombrePresents = presents.length;

    const retards = presents.filter(p => {
      if (!p.heure_arrivee || !p.employe.heure_arrivee_normale) return false;
      return p.heure_arrivee > p.employe.heure_arrivee_normale;
    });

    const nombreRetards = retards.length;
    const nombreAbsents = totalEmployes - nombrePresents;
    const pourcentagePresence = totalEmployes > 0
      ? Math.round((nombrePresents / totalEmployes) * 100)
      : 0;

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
        pourcentage: nombrePresents > 0
          ? Math.round((nombreRetards / nombrePresents) * 100)
          : 0
      },
      absences: {
        nombre: nombreAbsents,
        pourcentage: totalEmployes > 0
          ? Math.round((nombreAbsents / totalEmployes) * 100)
          : 0
      },
      details: {
        employes_presents: presents.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee,
          heure_arrivee_normale: p.employe.heure_arrivee_normale,
          heure_depart: p.heure_depart,
          est_en_retard: p.heure_arrivee > p.employe.heure_arrivee_normale,
          duree_retard: p.heure_arrivee > p.employe.heure_arrivee_normale
            ? calculateRetardDuration(p.employe.heure_arrivee_normale, p.heure_arrivee)
            : null
        })),
        employes_en_retard: retards.map(p => ({
          id: p.employe.id,
          nom: `${p.employe.prenom} ${p.employe.nom}`,
          poste: p.employe.poste,
          heure_arrivee: p.heure_arrivee,
          heure_attendue: p.employe.heure_arrivee_normale,
          duree_retard: calculateRetardDuration(p.employe.heure_arrivee_normale, p.heure_arrivee)
        }))
      }
    };

    res.json(statistiques);
  } catch (error) {
    console.error("Erreur lors du calcul des statistiques:", error);
    res.status(500).json({
      message: "Erreur lors du calcul des statistiques de présence",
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
        message: "La date de début ne peut pas être antérieure à aujourd'hui",
      });
    }

    if (endDate <= startDate) {
      return res.status(400).json({
        message: "La date de fin doit être postérieure à la date de début",
      });
    }

    // Vérifier les chevauchements de congés
    const overlappingLeaves = await Conge.findAll({
      where: {
        employe_id,
        statut: { [Op.in]: ["en_attente", "approuve"] },
        [Op.or]: [
          {
            date_debut: { [Op.between]: [startDate, endDate] },
          },
          {
            date_fin: { [Op.between]: [startDate, endDate] },
          },
          {
            [Op.and]: [
              { date_debut: { [Op.lte]: startDate } },
              { date_fin: { [Op.gte]: endDate } },
            ],
          },
        ],
      },
    });

    if (overlappingLeaves.length > 0) {
      return res.status(400).json({
        message: "Il existe déjà un congé sur cette période",
      });
    }

    // Création du congé
    const conge = await Conge.create({
      employe_id,
      date_debut: startDate,
      date_fin: endDate,
      type,
      commentaire,
      statut: "en_attente",
    });

    // Récupérer l'employé
    const employe = await Employe.findByPk(employe_id);

    // Créer la notification
    const nouvelleNotification = await notifierDemandeCongeEnAttente(
      conge,
      employe
    );

    // Émettre la notification via socket.io
    const io = getIo();
    io.emit("notification", nouvelleNotification);

    // Récupérer le congé avec les informations de l'employé
    const congeWithEmployee = await Conge.findByPk(conge.id, {
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
    });

    // Une seule réponse envoyée ici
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
        [Op.between]: [new Date(date_debut), new Date(date_fin)],
      };
    }

    const conges = await Conge.findAll({
      where,
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json({
      data: conges,
      message: "Liste des congés récupérée avec succès",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un congé par ID
exports.getCongeById = async (req, res) => {
  try {
    const conge = await Conge.findByPk(req.params.id, {
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
    });

    if (!conge) {
      return res.status(404).json({ message: "Congé non trouvé" });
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
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
      order: [["date_debut", "DESC"]],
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
      return res.status(404).json({ message: "Congé non trouvé" });
    }

    if (conge.statut !== "en_attente") {
      return res.status(400).json({
        message: "Seuls les congés en attente peuvent être approuvés",
      });
    }

    await conge.update({ statut: "approuve" });

    const updatedConge = await Conge.findByPk(req.params.id, {
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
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
      return res.status(404).json({ message: "Congé non trouvé" });
    }

    if (conge.statut !== "en_attente") {
      return res.status(400).json({
        message: "Seuls les congés en attente peuvent être refusés",
      });
    }

    await conge.update({
      statut: "refuse",
      commentaire: motif_refus
        ? `${
            conge.commentaire ? conge.commentaire + " - " : ""
          }Motif de refus: ${motif_refus}`
        : conge.commentaire,
    });

    const updatedConge = await Conge.findByPk(req.params.id, {
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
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
      return res.status(404).json({ message: "Congé non trouvé" });
    }

    // Seuls les congés en attente peuvent être modifiés
    if (conge.statut !== "en_attente") {
      return res.status(400).json({
        message: "Seuls les congés en attente peuvent être modifiés",
      });
    }

    await conge.update(req.body);

    const updatedConge = await Conge.findByPk(req.params.id, {
      include: [
        {
          model: Employe,
          as: "employe",
        },
      ],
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
      return res.status(404).json({ message: "Congé non trouvé" });
    }

    // Seuls les congés en attente ou refusés peuvent être supprimés
    if (conge.statut === "approuve") {
      return res.status(400).json({
        message: "Les congés approuvés ne peuvent pas être supprimés",
      });
    }

    await conge.destroy();
    res.json({ message: "Congé supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Statistiques des congés
exports.getCongeStats = async (req, res) => {
  try {
    const stats = await Conge.findAll({
      attributes: [
        "statut",
        [Conge.sequelize.fn("COUNT", Conge.sequelize.col("id")), "count"],
      ],
      group: ["statut"],
    });

    const typeStats = await Conge.findAll({
      attributes: [
        "type",
        [Conge.sequelize.fn("COUNT", Conge.sequelize.col("id")), "count"],
      ],
      group: ["type"],
    });

    res.json({
      byStatus: stats,
      byType: typeStats,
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
      order: [["date_avance", "DESC"]],
    });
    res.json(avances);
  } catch (error) {
    res.status(500).json({ message: error.message });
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
            db.Sequelize.where(
              db.Sequelize.fn("MONTH", db.Sequelize.col("date_pointage")),
              mois
            ),
            db.Sequelize.where(
              db.Sequelize.fn("YEAR", db.Sequelize.col("date_pointage")),
              annee
            ),
          ],
        },
      },
    });

    const conges = await Conge.findAll({
      where: {
        employe_id: employeId,
        date_debut: {
          [db.Sequelize.Op.and]: [
            db.Sequelize.where(
              db.Sequelize.fn("MONTH", db.Sequelize.col("date_debut")),
              mois
            ),
            db.Sequelize.where(
              db.Sequelize.fn("YEAR", db.Sequelize.col("date_debut")),
              annee
            ),
          ],
        },
      },
    });

    const avances = await Avance.findAll({
      where: {
        employe_id: employeId,
        date_avance: {
          [db.Sequelize.Op.and]: [
            db.Sequelize.where(
              db.Sequelize.fn("MONTH", db.Sequelize.col("date_avance")),
              mois
            ),
            db.Sequelize.where(
              db.Sequelize.fn("YEAR", db.Sequelize.col("date_avance")),
              annee
            ),
          ],
        },
      },
    });

    res.json({
      pointages,
      conges,
      avances,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getHROverview = async (req, res) => {
  try {
    const today = new Date();
    const todayDate = today.toISOString().split("T")[0]; // Format YYYY-MM-DD

    // 1. Statistiques générales
    // Nombre total d'employés actifs
    const totalEmployes = await Employe.count({
      where: {
        statut: "actif",
      },
    });

    // Nombre d'employés présents aujourd'hui
    const presentsAujourdhui = await Pointage.count({
      where: {
        date: todayDate,
        heure_arrivee: {
          [Op.not]: null,
        },
      },
    });

    // Nombre de demandes de congés en attente
    const congesEnAttente = await Conge.count({
      where: {
        statut: "en_attente",
      },
    });

    // 2. Activités récentes (dernières 24-48h)
    const derniers2Jours = new Date();
    derniers2Jours.setDate(derniers2Jours.getDate() - 2);

    // Nouveaux employés ajoutés récemment
    const nouveauxEmployes = await Employe.findAll({
      where: {
        created_at: {
          [Op.gte]: derniers2Jours,
        },
      },
      order: [["created_at", "DESC"]],
      limit: 3,
      attributes: ["id", "nom", "prenom", "poste", "created_at"],
    });

    // Congés récemment approuvés
    const congesApprouves = await Conge.findAll({
      where: {
        statut: "approuve",
        updated_at: {
          [Op.gte]: derniers2Jours,
        },
      },
      include: [
        {
          model: Employe,
          as: "employe",
          attributes: ["nom", "prenom"],
        },
      ],
      order: [["updated_at", "DESC"]],
      limit: 3,
      attributes: ["id", "date_debut", "date_fin", "type", "updated_at"],
    });

    // Fonction helper pour calculer la différence de temps
    const getTimeAgo = (date) => {
      const now = new Date();
      const diffInMinutes = Math.floor((now - new Date(date)) / (1000 * 60));

      if (diffInMinutes < 60) {
        return `Il y a ${diffInMinutes}min`;
      } else if (diffInMinutes < 1440) {
        // moins de 24h
        const hours = Math.floor(diffInMinutes / 60);
        return `Il y a ${hours}h`;
      } else {
        const days = Math.floor(diffInMinutes / 1440);
        return `Il y a ${days} jour${days > 1 ? "s" : ""}`;
      }
    };

    // Fonction helper pour calculer la durée du congé
    const calculerDureeConge = (dateDebut, dateFin) => {
      const debut = new Date(dateDebut);
      const fin = new Date(dateFin);
      const diffTime = Math.abs(fin - debut);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    };

    // 3. Construire les activités récentes
    const activitesRecentes = [];

    // Ajouter les nouveaux employés
    nouveauxEmployes.forEach((employe) => {
      activitesRecentes.push({
        type: "nouvel_employe",
        titre: "Nouvel employé ajouté",
        description: `${employe.prenom} ${employe.nom} - ${employe.poste}`,
        temps: getTimeAgo(employe.created_at),
        icon: "plus",
        color: "green",
      });
    });

    // Ajouter les congés approuvés
    congesApprouves.forEach((conge) => {
      const duree = calculerDureeConge(conge.date_debut, conge.date_fin);
      activitesRecentes.push({
        type: "conge_approuve",
        titre: "Demande de congé approuvée",
        description: `${conge.employe.prenom} ${
          conge.employe.nom
        } - ${duree} jour${duree > 1 ? "s" : ""}`,
        temps: getTimeAgo(conge.updated_at),
        icon: "calendar",
        color: "blue",
      });
    });

    // Activité fictive pour les bulletins de paie (à adapter selon votre modèle)
    activitesRecentes.push({
      type: "bulletins_paie",
      titre: "Bulletins de paie générés",
      description: `Mois de ${today.toLocaleDateString("fr-FR", {
        month: "long",
        year: "numeric",
      })}`,
      temps: "Il y a 1 jour",
      icon: "dollar",
      color: "purple",
    });

    // Trier les activités par ordre chronologique (les plus récentes en premier)
    activitesRecentes.sort((a, b) => {
      // Logique de tri basée sur le temps (simplifié)
      const timeOrder = { min: 1, h: 60, jour: 1440 };
      const getMinutes = (temps) => {
        const match = temps.match(/Il y a (\d+)(min|h|jour)/);
        if (match) {
          return parseInt(match[1]) * (timeOrder[match[2]] || 1440);
        }
        return 1440; // Par défaut
      };
      return getMinutes(a.temps) - getMinutes(b.temps);
    });

    // 4. Préparer la réponse
    const hrOverview = {
      statistiques: {
        total_employes: totalEmployes,
        presents_aujourdhui: presentsAujourdhui,
        conges_en_attente: congesEnAttente,
      },
      activites_recentes: activitesRecentes.slice(0, 5),
      actions_rapides: [
        {
          titre: "Ajouter un employé",
          description: "Créer un nouveau dossier",
          icon: "users",
          color: "blue",
          route: "/hr/employes/nouveau",
        },
        {
          titre: "Demande de congé",
          description: "Nouvelle demande",
          icon: "calendar",
          color: "yellow",
          route: "/hr/conges/nouveau",
        },
      ],
      meta: {
        date_generation: today.toISOString(),
        periode: todayDate,
      },
    };

    res.json(hrOverview);
  } catch (error) {
    console.error("Erreur lors de la récupération de l'overview RH:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération des données RH",
      error: error.message,
    });
  }
};

// Contrôleur pour récupérer les détails des congés en attente
exports.getCongesEnAttente = async (req, res) => {
  try {
    const congesEnAttente = await Conge.findAll({
      where: {
        statut: "en_attente",
      },
      include: [
        {
          model: Employe,
          as: "employe",
          attributes: ["id", "nom", "prenom", "poste"],
        },
      ],
      order: [["created_at", "ASC"]],
      attributes: [
        "id",
        "date_debut",
        "date_fin",
        "type",
        "commentaire",
        "created_at",
      ],
    });

    const congesFormatted = congesEnAttente.map((conge) => {
      const duree =
        Math.ceil(
          (new Date(conge.date_fin) - new Date(conge.date_debut)) /
            (1000 * 60 * 60 * 24)
        ) + 1;
      return {
        id: conge.id,
        employe: {
          nom: `${conge.employe.prenom} ${conge.employe.nom}`,
          poste: conge.employe.poste,
        },
        periode: {
          debut: conge.date_debut,
          fin: conge.date_fin,
          duree: duree,
        },
        type: conge.type,
        commentaire: conge.commentaire,
        date_demande: conge.created_at,
      };
    });

    res.json({
      total: congesEnAttente.length,
      conges: congesFormatted,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des congés en attente:",
      error
    );
    res.status(500).json({
      message: "Erreur lors de la récupération des congés en attente",
      error: error.message,
    });
  }
};

exports.getEmployeeStatistique = async (req, res) => {
  try {
    const { employeId } = req.params;
    const currentDate = new Date();
    const startMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    // Récupérer l'employé avec son heure normale
    const employe = await Employe.findByPk(employeId);
    if (!employe) {
      return res.status(404).json({ message: "Employé non trouvé" });
    }

    const conges = await Conge.count({
      where: {
        employe_id: employeId,
        statut: "approuve",
        [Op.or]: [
          { date_debut: { [Op.between]: [startMonth, endMonth] } },
          { date_fin: { [Op.between]: [startMonth, endMonth] } }
        ]
      }
    });

    const pointages = await Pointage.findAll({
      where: {
        employe_id: employeId,
        date: { [Op.between]: [startMonth, endMonth] }
      }
    });

    const joursOuvrables = getBusinessDays(startMonth, endMonth);
    const joursPresents = pointages.length;
    const tauxPresence = joursOuvrables > 0
      ? ((joursPresents / joursOuvrables) * 100).toFixed(2)
      : 0;

    let heuresTravail = 0;
    let retards = 0;
    const heureDebutNormale = employe.heure_arrivee_normale || "08:00:00";

    pointages.forEach((p) => {
      if (p.heure_depart) {
        const debut = new Date(`2000-01-01T${p.heure_arrivee}`);
        const fin = new Date(`2000-01-01T${p.heure_depart}`);
        heuresTravail += (fin - debut) / (1000 * 60 * 60);
      }
      if (p.heure_arrivee > heureDebutNormale) {
        retards++;
      }
    });

    res.json({
      tauxPresence: parseFloat(tauxPresence),
      nombreConges: conges,
      heuresTravail: Math.round(heuresTravail * 100) / 100,
      nombreRetards: retards,
      heureArriveeNormale: heureDebutNormale
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};

function getBusinessDays(startDate, endDate) {
  let count = 0;
  const current = new Date(startDate);

  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

// Recherche employé (section :: Pointage (Module :: Réception))

exports.searchEmploye = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        message: "Le terme de recherche doit contenir au moins 2 caractères",
      });
    }

    const employes = await Employe.search(q);
    res.json(employes); // Bien retourner du JSON
  } catch (error) {
    console.error("Erreur lors de la recherche:", error);
    res.status(500).json({ message: "Erreur lors de la recherche" });
  }
};
