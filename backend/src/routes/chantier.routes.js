const express = require('express');
const router = express.Router();
const chantierController = require('../controllers/chantier.controller');

// Projet Chantier Routes
router.post('/projets', chantierController.createProjet);
router.get('/projets', chantierController.getAllProjets);
router.get('/projets/:id', chantierController.getProjetById);
router.put('/projets/:id', chantierController.updateProjet);
router.delete('/projets/:id', chantierController.deleteProjet);

// Material Routes
router.post('/materiaux', chantierController.createMateriau);
router.get('/materiaux', chantierController.getAllMateriaux);
router.put('/materiaux/:id', chantierController.updateMateriau);

// Material Consumption Routes
router.post('/consommation', chantierController.createConsommation);
router.get('/consommation/:projetId', chantierController.getConsommationsByProjet);

// Tool Routes
router.post('/outillage', chantierController.createOutillage);
router.get('/outillage', chantierController.getAllOutillages);
router.put('/outillage/:id', chantierController.updateOutillage);

module.exports = router; 