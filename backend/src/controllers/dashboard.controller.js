const db = require("../models");
const { getIo } = require("../config/socket");
const Employe = db.employes;
const Pointage = db.pointages;
const Notification = db.Notification;
const Conge = db.conges;
const DemandeStock = db.demandesStock;
const Reservation = db.reservations;
const { Op } = db.Sequelize;
const {
  getDashboardNotificationsData,
} = require("../service/dashboard.service");
// exports.getDashboardNotifications = async (req, res) => {
//   try {
//     const dashboardData = await getDashboardNotificationsData();
//     const io = getIo();
//     io.emit("notification", dashboardData.notifications);
//     res.json(dashboardData);
//   } catch (error) {
//     console.error('Erreur lors de la récupération des notifications du dashboard:', error);
//     res.status(500).json({
//       message: 'Erreur lors de la récupération des notifications',
//       error: error.message
//     });
//   }
// };

exports.getDashboardNotifications = async (req, res) => {
  try {
    // Récupérer les notifications non lues, soit générales (id_employe est null), soit pour l'utilisateur
    const notifications = await Notification.findAll({
      where: {
        lu: false,
      },
      order: [["createdAt", "DESC"]],
      limit: 10,
    });

    res.json(notifications.map(formatNotificationForFrontend));
  } catch (error) {
    res.status(500).send({
      message: "Erreur lors de la récupération des notifications.",
      error: error.message,
    });
  }
};

const formatNotificationForFrontend = (notification) => {
  // Fonction pour calculer le temps écoulé (vous pouvez la réutiliser de l'ancien code)
  const getTimeAgo = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - new Date(date)) / (1000 * 60));
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes}min`;
    if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `Il y a ${hours}h`;
    }
    const days = Math.floor(diffInMinutes / 1440);
    return `Il y a ${days} jour${days > 1 ? "s" : ""}`;
  };

  // Mapper les icônes et couleurs en fonction du type
  const iconMap = {
    error: "alert-triangle",
    warning: "alert-triangle",
    info: "info",
    success: "check-circle",
  };
  const colorMap = {
    error: "red",
    warning: "yellow",
    info: "blue",
    success: "green",
  };

  return {
    id: notification.id,
    type: notification.type,
    module: notification.module,
    titre: notification.titre,
    message: notification.message,
    temps: getTimeAgo(notification.createdAt), // Transformation ici
    icon: iconMap[notification.type] || "bell", // Transformation ici
    color: colorMap[notification.type] || "gray", // Transformation ici
    route: notification.donneesLiees?.route, // Extraction ici
  };
};

exports.markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;

    // On s'assure que l'utilisateur a le droit de marquer cette notification comme lue
    const [updatedRowsCount] = await Notification.update(
      { lu: true },
      {
        where: {
          id: notificationId,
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
    res.status(500).send({
      message: "Erreur lors de la mise à jour de la notification.",
      error: error.message,
    });
  }
};

// Version simplifiée pour utilisation rapide
async function getQuickDashboardNotifications() {
  try {
    const notifications = [];
    const today = new Date();
    const todayDate = today.toISOString().split("T")[0];

    // Stock - Demandes urgentes
    const stockUrgent = await DemandeStock.count({
      where: { statut: "en_attente", priorite: "urgente" },
    });
    if (stockUrgent > 0) {
      notifications.push({
        id: "stock_urgent",
        type: "error",
        message: `${stockUrgent} demande(s) de stock urgente(s)`,
        time: "Maintenant",
        module: "Stock",
      });
    }

    // RH - Congés en attente
    const congesAttente = await Conge.count({
      where: { statut: "en_attente" },
    });
    if (congesAttente > 0) {
      notifications.push({
        id: "rh_conges",
        type: "warning",
        message: `${congesAttente} demande(s) de congé en attente`,
        time: "Maintenant",
        module: "RH",
      });
    }

    // Réservations - En attente
    const reservationsAttente = await Reservation.count({
      where: { statut: "en_attente", date_debut: { [Op.gte]: todayDate } },
    });
    if (reservationsAttente > 0) {
      notifications.push({
        id: "reservations_attente",
        type: "warning",
        message: `${reservationsAttente} réservation(s) en attente`,
        time: "Maintenant",
        module: "Réservations",
      });
    }

    return notifications.slice(0, 5);
  } catch (error) {
    console.log("Erreur notifications rapides:", error);
    throw new Error(
      "Erreur lors de la récupération des notifications: " + error.message
    );
  }
}
