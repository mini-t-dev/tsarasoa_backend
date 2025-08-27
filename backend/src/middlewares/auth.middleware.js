const jwt = require("jsonwebtoken");
const db = require("../models");
const Utilisateur = db.utilisateurs;

const verifyToken = (req, res, next) => {
  const token =
    req.headers["x-access-token"] || req.headers.authorization?.split(" ")[1];
  console.log(
    "============================\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n================================",
    token
  );

  if (!token) {
    return res.status(403).json({
      message: "Aucun token fourni!",
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "tsarasoa_secret_key"
    );
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Non autorisé!",
    });
  }
};

const isAdmin = async (req, res, next) => {
  try {
    const user = await Utilisateur.findByPk(req.userId);
    console.log(
      "============================\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n================================",
      user
    );
    if (user && user.role === "admin") {
      next();
      return;
    }

    res.status(403).json({
      message: "Rôle Admin requis!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la vérification du rôle: " + error.message,
    });
  }
};

module.exports = {
  verifyToken,
  isAdmin,
};
