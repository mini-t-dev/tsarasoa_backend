// const { Employe, Pointage, BulletinPaie } = require('../models');
const { Op } = require('sequelize');

const db = require('../models');
const Employe = db.employes;
const Pointage = db.pointages;
const BulletinPaie = db.bulletinsPaie;

// Configuration des paramètres de paie (à adapter selon vos besoins)
const CONFIG_PAIE = {
  HEURES_SEMAINE: 40, // Heures de travail par semaine
  TAUX_COTISATIONS: 0.23, // 23% de cotisations sociales
  TAUX_IMPOTS: 0.10, // 10% d'impôts
  HEURE_DEBUT_STANDARD: '08:00:00',
  HEURE_FIN_STANDARD: '17:00:00',
  PAUSE_DEJEUNER: 1 // 1 heure de pause déjeuner
};

// Fonction utilitaire pour calculer la différence en heures entre deux heures
const calculerDifferenceHeures = (heureDebut, heureFin) => {
  if (!heureDebut || !heureFin) return 0;
  
  const [h1, m1] = heureDebut.split(':').map(Number);
  const [h2, m2] = heureFin.split(':').map(Number);
  
  const debut = h1 + m1 / 60;
  const fin = h2 + m2 / 60;
  
  return Math.max(0, fin - debut - CONFIG_PAIE.PAUSE_DEJEUNER);
};

// Fonction utilitaire pour calculer le retard en minutes
const calculerRetard = (heureArrivee, heureStandard = CONFIG_PAIE.HEURE_DEBUT_STANDARD) => {
  if (!heureArrivee) return 0;
  
  const [h1, m1] = heureStandard.split(':').map(Number);
  const [h2, m2] = heureArrivee.split(':').map(Number);
  
  const heureStandardMinutes = h1 * 60 + m1;
  const heureArriveeMinutes = h2 * 60 + m2;
  
  return Math.max(0, heureArriveeMinutes - heureStandardMinutes);
};

// Calculer les données de pointage pour une période
const calculerDonneesPointage = async (employeId, dateDebut, dateFin) => {
  const pointages = await Pointage.findAll({
    where: {
      employe_id: employeId,
      date: {
        [Op.between]: [dateDebut, dateFin]
      }
    },
    order: [['date', 'ASC']]
  });

  // Calculer le nombre de jours ouvrables dans la période
  const debut = new Date(dateDebut);
  const fin = new Date(dateFin);
  let joursOuvrables = 0;
  
  for (let d = new Date(debut); d <= fin; d.setDate(d.getDate() + 1)) {
    const jourSemaine = d.getDay();
    if (jourSemaine !== 0 && jourSemaine !== 6) { 
      joursOuvrables++;
    }
  }

  const heuresPrevues = joursOuvrables * 8; 
  let heuresTravaillees = 0;
  let minutesRetardTotal = 0;
  
  const detailsJours = [];

  pointages.forEach(pointage => {
    const heuresJour = calculerDifferenceHeures(pointage.heure_arrivee, pointage.heure_depart);
    const retardJour = calculerRetard(pointage.heure_arrivee);
    
    heuresTravaillees += heuresJour;
    minutesRetardTotal += retardJour;
    
    detailsJours.push({
      date: pointage.date,
      heure_arrivee: pointage.heure_arrivee,
      heure_depart: pointage.heure_depart,
      heures_travaillees: heuresJour,
      retard_minutes: retardJour,
      commentaire: pointage.commentaire
    });
  });

  const heuresAbsences = Math.max(0, heuresPrevues - heuresTravaillees);

  return {
    heuresPrevues,
    heuresTravaillees,
    heuresAbsences,
    minutesRetardTotal,
    joursOuvrables,
    joursPresents: pointages.length,
    detailsJours
  };
};

// Générer un bulletin de paie
exports.genererBulletinPaie = async (req, res) => {
  try {
    const { employe_id, periode_debut, periode_fin } = req.body;

    // Vérifier que l'employé existe
    const employe = await Employe.findByPk(employe_id);
    if (!employe) {
      return res.status(404).json({ message: 'Employé non trouvé' });
    }

    // Vérifier qu'un bulletin n'existe pas déjà pour cette période
    const bulletinExistant = await BulletinPaie.findOne({
      where: {
        employe_id,
        periode_debut,
        periode_fin
      }
    });

    if (bulletinExistant) {
      return res.status(400).json({ 
        message: 'Un bulletin de paie existe déjà pour cette période',
        bulletin: bulletinExistant
      });
    }

    // Calculer les données de pointage
    const donneesPointage = await calculerDonneesPointage(employe_id, periode_debut, periode_fin);

    // Calculer le salaire
    const tauxHoraire = parseFloat(employe.salaire_base) / (CONFIG_PAIE.HEURES_SEMAINE * 4.33); // Salaire mensuel / heures mensuelles moyennes
    const salaireBasePeriode = tauxHoraire * donneesPointage.heuresTravaillees;
    
    // Déductions pour retards (exemple: 0.5% du salaire par heure de retard)
    const penaliteRetard = (donneesPointage.minutesRetardTotal / 60) * tauxHoraire * 0.5;
    
    const salaireBrut = Math.max(0, salaireBasePeriode - penaliteRetard);
    const cotisationsSociales = salaireBrut * CONFIG_PAIE.TAUX_COTISATIONS;
    const impots = salaireBrut * CONFIG_PAIE.TAUX_IMPOTS;
    const salaireNet = salaireBrut - cotisationsSociales - impots;

    // Préparer les détails de calcul
    const detailsCalcul = {
      taux_horaire: tauxHoraire.toFixed(2),
      salaire_base_periode: salaireBasePeriode.toFixed(2),
      penalite_retard: penaliteRetard.toFixed(2),
      taux_cotisations: CONFIG_PAIE.TAUX_COTISATIONS,
      taux_impots: CONFIG_PAIE.TAUX_IMPOTS,
      pointage: donneesPointage
    };

    // Créer le bulletin de paie
    const bulletin = await BulletinPaie.create({
      employe_id,
      periode_debut,
      periode_fin,
      salaire_base: employe.salaire_base,
      heures_prevues: donneesPointage.heuresPrevues,
      heures_travaillees: donneesPointage.heuresTravaillees,
      heures_absences: donneesPointage.heuresAbsences,
      minutes_retard_total: donneesPointage.minutesRetardTotal,
      salaire_brut: salaireBrut,
      cotisations_sociales: cotisationsSociales,
      impots: impots,
      salaire_net: salaireNet,
      details_calcul: detailsCalcul,
      statut: 'brouillon'
    });

    // Inclure les données de l'employé dans la réponse
    const bulletinAvecEmploye = await BulletinPaie.findByPk(bulletin.id, {
      include: [{
        model: Employe,
        attributes: ['nom', 'prenom', 'poste']
      }]
    });

    res.status(201).json({
      message: 'Bulletin de paie généré avec succès',
      bulletin: bulletinAvecEmploye
    });

  } catch (error) {
    console.error('Erreur lors de la génération du bulletin:', error);
    res.status(500).json({ message: error.message });
  }
};

// Obtenir tous les bulletins d'un employé
exports.getBulletinsEmploye = async (req, res) => {
  try {
    const { employe_id } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    const bulletins = await BulletinPaie.findAndCountAll({
      where: { employe_id },
      include: [{
        model: Employe,
        attributes: ['nom', 'prenom', 'poste']
      }],
      order: [['periode_debut', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      bulletins: bulletins.rows,
      total: bulletins.count,
      currentPage: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(bulletins.count / limit)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un bulletin spécifique avec détails complets
exports.getBulletinDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const bulletin = await BulletinPaie.findByPk(id, {
      include: [{
        model: Employe,
        attributes: ['nom', 'prenom', 'poste', 'email']
      }]
    });

    if (!bulletin) {
      return res.status(404).json({ message: 'Bulletin de paie non trouvé' });
    }

    res.json(bulletin);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Valider un bulletin de paie
exports.validerBulletin = async (req, res) => {
  try {
    const { id } = req.params;

    const bulletin = await BulletinPaie.findByPk(id);
    if (!bulletin) {
      return res.status(404).json({ message: 'Bulletin de paie non trouvé' });
    }

    if (bulletin.statut !== 'brouillon') {
      return res.status(400).json({ message: 'Seuls les bulletins en brouillon peuvent être validés' });
    }

    bulletin.statut = 'valide';
    await bulletin.save();

    res.json({
      message: 'Bulletin de paie validé avec succès',
      bulletin
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un résumé des bulletins pour une période
exports.getResumeBulletins = async (req, res) => {
  try {
    const { date_debut, date_fin } = req.query;

    if (!date_debut || !date_fin) {
      return res.status(400).json({ message: 'Les dates de début et fin sont requises' });
    }

    const bulletins = await BulletinPaie.findAll({
      where: {
        periode_debut: {
          [Op.gte]: date_debut
        },
        periode_fin: {
          [Op.lte]: date_fin
        }
      },
      include: [{
        model: Employe,
        attributes: ['nom', 'prenom', 'poste']
      }],
      order: [['periode_debut', 'DESC']]
    });

    // Calculer les totaux
    const resume = bulletins.reduce((acc, bulletin) => {
      acc.total_bulletins += 1;
      acc.total_salaire_brut += parseFloat(bulletin.salaire_brut);
      acc.total_cotisations += parseFloat(bulletin.cotisations_sociales);
      acc.total_impots += parseFloat(bulletin.impots);
      acc.total_salaire_net += parseFloat(bulletin.salaire_net);
      acc.total_heures_travaillees += parseFloat(bulletin.heures_travaillees);
      acc.total_heures_absences += parseFloat(bulletin.heures_absences);
      
      return acc;
    }, {
      total_bulletins: 0,
      total_salaire_brut: 0,
      total_cotisations: 0,
      total_impots: 0,
      total_salaire_net: 0,
      total_heures_travaillees: 0,
      total_heures_absences: 0
    });

    res.json({
      periode: { date_debut, date_fin },
      resume,
      bulletins
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};