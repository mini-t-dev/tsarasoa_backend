const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');
const clientsController = require('../controllers/clients.controller');

// // Apply authentication middleware to all routes
// router.use(verifyToken);

// Get all clients
router.get('/', clientsController.findAll);

// Search clients
router.get('/search', clientsController.search);

// Get client by ID
router.get('/:id', clientsController.findOne);

// Create a new client
router.post('/', clientsController.create);

// Update client
router.put('/:id', clientsController.update);

// Delete client (admin only)
router.delete('/:id', isAdmin, clientsController.delete);

module.exports = router; 