const express = require('express');
const router = express.Router();
const buanderieController = require('../controllers/buanderie.controller');

// Buanderie Routes
router.post('/', buanderieController.createBuanderie);
router.get('/', buanderieController.getAllBuanderies);
router.get('/:id', buanderieController.getBuanderieById);
router.put('/:id', buanderieController.updateBuanderie);
router.delete('/:id', buanderieController.deleteBuanderie);

// Additional Routes
router.get('/date-range', buanderieController.getBuanderiesByDateRange);
router.get('/status', buanderieController.getBuanderiesByStatus);

module.exports = router; 