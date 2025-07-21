const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/auth.middleware");
const authController = require("../controllers/auth.controller");
const { check } = require("express-validator");

// Validation middleware
const validateUser = [
  check("email", "Email valide requis").isEmail(),
  check(
    "mot_de_passe",
    "Le mot de passe doit contenir au moins 6 caractères"
  ).isLength({ min: 6 }),
  check("nom", "Le nom est requis").notEmpty(),
  check("prenom", "Le prénom est requis").notEmpty(),
];

// Register a new user
router.post("/register", validateUser, authController.register);

// Login user
router.post(
  "/login",
  [
    check("email", "Email valide requis").isEmail(),
    check("mot_de_passe", "Le mot de passe est requis").notEmpty(),
  ],
  authController.login
);

// Get current user
router.get("/me", verifyToken, authController.getCurrentUser);

module.exports = router;
