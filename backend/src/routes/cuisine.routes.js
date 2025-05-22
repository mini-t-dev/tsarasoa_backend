const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');
const cuisineController = require('../controllers/cuisine.controller');

// Apply authentication middleware to all routes
router.use(verifyToken);

// -------------- Ingredients Routes --------------

// Get all ingredients (public)
router.get('/ingredients', cuisineController.findAllIngredients);

// Get ingredient by ID (public)
router.get('/ingredients/:id', cuisineController.findIngredientById);

// Get ingredients with low stock (public)
router.get('/ingredients/alert/low-stock', cuisineController.findLowStock);

// Admin only routes
// Create new ingredient (admin only)
router.post('/ingredients', isAdmin, cuisineController.createIngredient);

// Update ingredient (admin only)
router.put('/ingredients/:id', isAdmin, cuisineController.updateIngredient);

// Delete ingredient (admin only)
router.delete('/ingredients/:id', isAdmin, cuisineController.deleteIngredient);

// -------------- Stock Movements Routes --------------

// Record stock movement (admin only)
router.post('/stock/movement', isAdmin, cuisineController.recordStockMovement);

// Get stock movements for an ingredient
router.get('/stock/movements/:ingredientId', cuisineController.getStockMovements);

// -------------- Stock Requests Routes --------------

// Create a stock request (all authenticated users)
router.post('/stock/requests', cuisineController.createStockRequest);

// Get user's stock requests
router.get('/stock/requests/user', cuisineController.getUserStockRequests);

// Get all stock requests (admin only)
router.get('/stock/requests', isAdmin, cuisineController.getAllStockRequests);

// Update stock request status (admin only)
router.put('/stock/requests/:id', isAdmin, cuisineController.updateStockRequestStatus);

module.exports = router; 
 