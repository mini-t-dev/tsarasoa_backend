// routes/logisticsRoutes.js
const express = require('express');
const router = express.Router();
const logisticsController = require('../controllers/logistics.controller');

// Route pour récupérer tous les items (matériaux et ingrédients) - pour le bouton Liste
router.get('/items', logisticsController.getAllItems);

// Routes pour récupérer les mouvements
router.get('/mouvements-stock', logisticsController.getAllMouvementsStock);
router.get('/mouvements-materiaux', logisticsController.getAllMouvementsMateriaux);

// Route pour récupérer les entrées (pour le bouton Entrée)
router.get('/entries', logisticsController.getEntries);

// Route pour récupérer les sorties (pour le bouton Sortie)
router.get('/exits', logisticsController.getExits);

module.exports = router;