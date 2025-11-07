// controllers/notification.controller.js
const { Notification } = require("../models");
const { Op } = require("sequelize");

// Obtenir les notifications pour l'utilisateur connecté
exports.getNotificationsForUser = async (req, res) => {
  try {
    // Récupérer les notifications non lues, soit générales (id_employe est null), soit pour l'utilisateur
    const notifications = await Notification.findAll({
      where: {
        [Op.or]: [
          { id_employe: null },
          { id_employe: req.user.id }, // Supposons que req.user.id provient de votre middleware d'auth
        ],
        lu: false,
      },
      order: [["createdAt", "DESC"]],
      limit: 10, // Limiter comme avant
    });

    res.status(200).send(notifications);
  } catch (error) {
    res
      .status(500)
      .send({
        message: "Erreur lors de la récupération des notifications.",
        error: error.message,
      });
  }
};

// Marquer une notification comme lue
exports.markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;

    // On s'assure que l'utilisateur a le droit de marquer cette notification comme lue
    const [updatedRowsCount] = await Notification.update(
      { lu: true },
      {
        where: {
          id: notificationId,
          [Op.or]: [{ id_employe: null }, { id_employe: req.user.id }],
        },
      }
    );

    if (updatedRowsCount === 0) {
      return res
        .status(404)
        .send({ message: "Notification non trouvée ou déjà lue." });
    }

    res.status(200).send({ message: "Notification marquée comme lue." });
  } catch (error) {
    res
      .status(500)
      .send({
        message: "Erreur lors de la mise à jour de la notification.",
        error: error.message,
      });
  }
};
