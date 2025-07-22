const bcrypt = require("bcrypt");
const db = require("../models");
const reservationModel = require("../models/reservation.model");
const Utilisateur = db.utilisateurs;

// Get tous les utilisateurs
exports.findAll = async (req, res) => {
  try {
    const users = await Utilisateur.findAll({
      attributes: { exclude: ["mot_de_passe"] },
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des utilisateurs",
    });
  }
};

// Get les utilisateurs par ID
exports.findOne = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await Utilisateur.findByPk(id, {
      attributes: { exclude: ["mot_de_passe"] },
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: `Utilisateur avec ID=${id} non trouvé` });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la récupération de l'utilisateur avec ID=${id}`,
    });
  }
};

// Update un utilisateur
exports.update = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if email is taken by another user
    if (req.body.email) {
      const existingUser = await Utilisateur.findOne({
        where: {
          email: req.body.email,
          id: { [db.Sequelize.Op.ne]: id },
        },
      });

      if (existingUser) {
        return res.status(400).json({
          message: "Cet email est déjà utilisé par un autre utilisateur",
        });
      }
    }

    // Hash password if provided
    const userData = { ...req.body };
    if (userData.mot_de_passe) {
      userData.mot_de_passe = await bcrypt.hash(userData.mot_de_passe, 10);
    }

    const [updated] = await Utilisateur.update(userData, {
      where: { id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Utilisateur avec ID=${id} non trouvé` });
    }

    res.status(200).json({ message: "Utilisateur mis à jour avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de l'utilisateur avec ID=${id}`,
    });
  }
};

// Delete un utilisateur
exports.delete = async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Utilisateur.destroy({
      where: { id },
    });

    if (deleted === 0) {
      return res
        .status(404)
        .json({ message: `Utilisateur avec ID=${id} non trouvé` });
    }

    res.status(200).json({ message: "Utilisateur supprimé avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression de l'utilisateur avec ID=${id}`,
    });
  }
};

// exports.createReservation = async (req, res) => {
//   try {
//     const response = req.body.response;
//     const findOneOfThem = reservationModel.create(response);
//     if (!findOneOfThem) {
//       return res
//         .status(500)
//         .json({ error: "No created message for sure guys" });
//     }
//     return res.status(200).json({ message: "Created with success" });
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json(error.message);
//   }
// };
