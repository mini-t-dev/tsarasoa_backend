const express = require('express');
const router = express.Router();
const chantierController = require('../controllers/chantier.controller');

// Projet Chantier Routes
router.post('/projets', chantierController.createProject);
router.get('/projets', chantierController.findAllProject);
router.get('/projets/:id', chantierController.findOneProject);
router.put('/projets/:id', chantierController.updateProject);
router.delete('/projets/:id', chantierController.deleteProject);
router.post('/projets/:id/allocations', chantierController.addMaterialProject);

// Material Routes
router.post('/materiaux', chantierController.createMaterial);
router.get('/materiaux', chantierController.findAllMaterials);
router.put('/materiaux/:id', chantierController.updateMaterial);
router.delete('/materiaux/:id', chantierController.deleteMaterial);
router.delete('/materiaux', chantierController.deleteMultipleMaterial);

router.post('/materiaux/entry',
  (req, res, next) => {
    req.body.type = 'entry';
    next();
  },
  chantierController.createMovement
);

router.post('/materiaux/exit',
  (req, res, next) => {
    req.body.type = 'exit';
    next();
  },
  chantierController.createMovement
);

router.get('/materiaux/:materialId/history', chantierController.getMaterialHistory);


// Material Consumption Routes
// router.post('/consommation', chantierController.createConsommation);
// router.get('/consommation/:projetId', chantierController.getConsommationsByProjet);

// Tool Routes
router.post('/outillage', chantierController.createOutillage);
router.get('/outillage', chantierController.getAllOutillages);
router.put('/outillage/:id', chantierController.updateOutillage);

module.exports = router; 