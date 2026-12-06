const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const db = require("../models");
const Utilisateur = db.utilisateurs;

// Créer un nouvel utilisateur
exports.register = async (req, res) => {
  try {
    // Check if email already exists
    const userExists = await Utilisateur.findOne({
      where: { email: req.body.email },
    });

    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }
    // Exiger un mot de passe fourni par le client
    if (!req.body.mot_de_passe || String(req.body.mot_de_passe).length < 6) {
      return res
        .status(400)
        .json({ message: "Le mot de passe est requis (6+ caractères)" });
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(req.body.mot_de_passe, 10);
    // const hashedPassword = await bcrypt.hash("admin123", 10);
    console.log("Password hashed:", hashedPassword);

    // Create user
    const newUser = await Utilisateur.create({
      nom: req.body.nom,
      prenom: req.body.prenom,
      email: req.body.email,
      mot_de_passe: hashedPassword,
      role: req.body.role || "rh",
    });
    // const newUser = await Utilisateur.create({
    //   nom: "admin",
    //   prenom: "adminn",
    //   email: "admin@gmail.com",
    //   mot_de_passe: hashedPassword,
    //   role: "admin",
    // });
    // Remove password from response
    const user = newUser.toJSON();
    delete user.mot_de_passe;

    res.status(201).json({
      message: "Utilisateur créé avec succès!",
      user,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création de l'utilisateur",
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    console.log("Login attempt for email:", req.body.email);

    // Find user by email
    const user = await Utilisateur.findOne({
      where: { email: req.body.email },
    });

    if (!user) {
      console.log("User not found");
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    console.log("User found:", user.email);
    console.log("Stored password hash:", user.mot_de_passe);
    console.log("Attempting to compare with:", req.body.mot_de_passe);

    // Check password

    /* juste teste verification de mot de passe pour le dev 
    const isPasswordValid = 
      req.body.mot_de_passe = 
      user.mot_de_passe
    console.log("Password comparison result:", isPasswordValid);
    */

    const isPasswordValid = await bcrypt.compare(
      req.body.mot_de_passe,
      user.mot_de_passe
    );
    console.log("Password comparison result:", isPasswordValid);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Mot de passe incorrect" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "tsarasoa_secret_key",
      { expiresIn: process.env.JWT_EXPIRATION || "24h" }
    );

    // Return user info and token
    res.status(200).json({
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      accessToken: token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: error.message || "Une erreur est survenue lors de la connexion",
    });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await Utilisateur.findByPk(req.userId, {
      attributes: { exclude: ["mot_de_passe"] },
    });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération de l'utilisateur",
    });
  }
};
