const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");
const cuisineController = require("../controllers/cuisine.controller");

// Apply authentication middleware to all routes
//router.use(verifyToken);

// -------------- Ingredients Routes --------------

// Get all ingredients (public)
router.get("/ingredients", cuisineController.findAllIngredients);

// Get ingredient by ID (public)
router.get("/ingredients/:id", cuisineController.findIngredientById);

// Get ingredients with low stock (public)
router.get("/ingredients/alert/low-stock", cuisineController.findLowStock);

// Admin only routes
// Create new ingredient (admin only)
router.post("/ingredients", cuisineController.createIngredient);
// router.post('/ingredients', isAdmin, cuisineController.createIngredient);

// Update ingredient (admin only)
router.put("/ingredients/:id", cuisineController.updateIngredient);

// Delete ingredient (admin only)
// router.delete('/ingredients/:id', isAdmin, cuisineController.deleteIngredient);
router.delete("/ingredients/:id", cuisineController.deleteIngredient);

// -------------- Stock Movements Routes --------------

// Record stock movement (admin only)
router.post("/stock/movements", cuisineController.recordStockMovement);

router.get("/stock/movements", cuisineController.getAllMouvementsStock);

// Get stock movements for an ingredient
router.get(
  "/stock/movements/:ingredientId",
  cuisineController.getStockMovements
);

// -------------- Stock Requests Routes --------------

// Create a stock request (all authenticated users)
router.post("/stock/requests", cuisineController.createStockRequest);

// Get user's stock requests
router.get("/stock/requests/user", cuisineController.getUserStockRequests);

// Get all stock requests (admin only)
router.get("/stock/requests", cuisineController.getAllStockRequests);

// Update stock request status (admin only)
router.put(
  "/stock/requests/:id",
  isAdmin,
  cuisineController.updateStockRequestStatus
);

// Route pour approuver une demande de stock
router.put("/stock/requests/:id/approve", cuisineController.approveRequest);

// Route pour rejeter/annuler une demande de stock
router.put("/stock/requests/:id/reject", cuisineController.rejectRequest);

// Route pour commander une demande de stock
router.put("/stock/requests/:id/order", cuisineController.orderRequest);

// -------------- Recipes Routes --------------

// Create a new recipe (admin only)
router.post("/recipes", cuisineController.createRecipe);

// Get all recipes (public)
router.get("/recipes", cuisineController.getAllRecipes);

// Route pour modifier complètement une recette
router.put("/recipes/:id", cuisineController.updateRecipe);

// Route pour supprimer définitivement une recette
router.delete("/recipes/:id", cuisineController.deleteRecipe);

// Routes pour les plans d'approvisionnement
router.post("/supply-plans", cuisineController.createSupplyPlan);
router.get("/supply-plans", cuisineController.getAllSupplyPlans);
router.put("/supply-plans/:id", cuisineController.updateSupplyPlan);
router.delete("/supply-plans/:id", cuisineController.deleteSupplyPlan);

// Routes spécifiques pour la validation
router.put("/supply-plans/:id/validate", cuisineController.validateSupplyPlan);
router.put(
  "/supply-plans/:id/invalidate",
  cuisineController.invalidateSupplyPlan
);

// Route pour les statistiques générales de cuisine
router.get("/statistiques/cuisine", cuisineController.getStatistiquesCuisine);

//Routes pour le dashboard
router.get("/dashboard", cuisineController.getDashboardData);

// -------------- Restrictions Routes --------------
router.post("/restrictions", cuisineController.createRestriction);
router.get("/restrictions", cuisineController.findAllRestrictions);
router.put("/restrictions/:id", cuisineController.updateRestriction);
router.delete("/restrictions/:id", cuisineController.deleteRestriction);

module.exports = router;
