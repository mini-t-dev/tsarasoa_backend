const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");
const utilisateursController = require("../controllers/utilisateurs.controller");

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get all users (admin only)
router.get("/", isAdmin, utilisateursController.findAll);

// Get user by ID (same user or admin)
router.get(
  "/:id",
  (req, res, next) => {
    if (req.userId == req.params.id) {
      return next();
    }
    return isAdmin(req, res, next);
  },
  utilisateursController.findOne
);

// Update user (same user or admin)
router.put(
  "/:id",
  (req, res, next) => {
    if (req.userId == req.params.id) {
      return next();
    }
    return isAdmin(req, res, next);
  },
  utilisateursController.update
);

// Delete user (admin only)
router.delete("/:id", isAdmin, utilisateursController.delete);

module.exports = router;
