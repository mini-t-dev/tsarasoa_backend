const express = require('express');
const router = express.Router();

const db = require('../models');
const Calendrier = db.Calendrier;


// GET /evenements/aujourdhui - Lister les événements du jour
router.get('/evenements/aujourdhui', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const evenements = await Calendrier.findAll({
      where: {
        date: today
      },
      order: [['createdAt', 'ASC']]
    });

    res.json({
      data: evenements,
      message: 'Événements récupérés avec succès',
      success: true
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des événements:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des événements',
      success: false
    });
  }
});

// GET /evenements/:date - Lister les événements d'une date spécifique
router.get('/evenements/:date', async (req, res) => {
  try {
    const { date } = req.params;
    
    // Validation de la date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        message: 'Format de date invalide. Utilisez YYYY-MM-DD',
        success: false
      });
    }

    const evenements = await Calendrier.findAll({
      where: {
        date: date
      },
      order: [['createdAt', 'ASC']]
    });

    res.json({
      data: evenements,
      message: 'Événements récupérés avec succès',
      success: true
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des événements:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des événements',
      success: false
    });
  }
});

// POST /evenements - Ajouter un nouvel événement
router.post('/evenements', async (req, res) => {
  try {
    const { date, titre, description } = req.body;

    // Validation des données
    if (!date || !titre) {
      return res.status(400).json({
        message: 'Les champs date et titre sont obligatoires',
        success: false
      });
    }

    // Validation du format de date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        message: 'Format de date invalide. Utilisez YYYY-MM-DD',
        success: false
      });
    }

    const nouvelEvenement = await Calendrier.create({
      date,
      titre,
      description: description || null
    });

    res.status(201).json({
      data: nouvelEvenement,
      message: 'Événement créé avec succès',
      success: true
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'événement:', error);
    
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        message: 'Données invalides',
        errors: error.errors.map(e => e.message),
        success: false
      });
    }

    res.status(500).json({
      message: 'Erreur lors de la création de l\'événement',
      success: false
    });
  }
});

// DELETE /evenements/:id - Supprimer un événement
router.delete('/evenements/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const evenement = await Calendrier.findByPk(id);
    if (!evenement) {
      return res.status(404).json({
        message: 'Événement non trouvé',
        success: false
      });
    }

    await evenement.destroy();

    res.json({
      message: 'Événement supprimé avec succès',
      success: true
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'événement:', error);
    res.status(500).json({
      message: 'Erreur lors de la suppression de l\'événement',
      success: false
    });
  }
});


module.exports = router;