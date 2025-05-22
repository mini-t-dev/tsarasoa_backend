const express = require('express');
const router = express.Router();
const prestationsController = require('../controllers/prestations.controller');

// Prestation Routes
router.post('/', prestationsController.createPrestation);
router.get('/', prestationsController.getAllPrestations);
router.get('/reservation/:reservationId', prestationsController.getPrestationsByReservation);
router.get('/type/:type', prestationsController.getPrestationsByType);
router.put('/:id', prestationsController.updatePrestation);
router.delete('/:id', prestationsController.deletePrestation);

// Statistics Route
router.get('/stats', prestationsController.getPrestationsStats);

module.exports = router;