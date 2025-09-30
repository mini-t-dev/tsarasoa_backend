const db = require('../models');
const { getIo } = require("../config/socket");
const Employe = db.employes;
const Pointage = db.pointages;
const Conge = db.conges;
const DemandeStock = db.demandesStock;
const Reservation = db.reservations;
const { Op } = db.Sequelize
const { getDashboardNotificationsData } = require('../service/dashboard.service');
exports.getDashboardNotifications = async (req, res) => {
  try {
    const dashboardData = await getDashboardNotificationsData();
    const io = getIo();
    io.emit("notification", dashboardData.notifications);
    res.json(dashboardData);
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications du dashboard:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des notifications',
      error: error.message
    });
  }
};

// Version simplifiée pour utilisation rapide
async function getQuickDashboardNotifications() {
  try {
    const notifications = [];
    const today = new Date();
    const todayDate = today.toISOString().split('T')[0];

    // Stock - Demandes urgentes
    const stockUrgent = await DemandeStock.count({
      where: { statut: 'en_attente', priorite: 'urgente' }
    });
    if (stockUrgent > 0) {
      notifications.push({
        id: "stock_urgent",
        type: "error",
        message: `${stockUrgent} demande(s) de stock urgente(s)`,
        time: "Maintenant",
        module: "Stock"
      });
    }

    // RH - Congés en attente
    const congesAttente = await Conge.count({
      where: { statut: 'en_attente' }
    });
    if (congesAttente > 0) {
      notifications.push({
        id: "rh_conges",
        type: "warning",
        message: `${congesAttente} demande(s) de congé en attente`,
        time: "Maintenant",
        module: "RH"
      });
    }

    // Réservations - En attente
    const reservationsAttente = await Reservation.count({
      where: { statut: 'en_attente', date_debut: { [Op.gte]: todayDate } }
    });
    if (reservationsAttente > 0) {
      notifications.push({
        id: "reservations_attente",
        type: "warning",
        message: `${reservationsAttente} réservation(s) en attente`,
        time: "Maintenant",
        module: "Réservations"
      });
    }

    return notifications.slice(0, 5);

  } catch (error) {
    console.log("Erreur notifications rapides:", error);
    throw new Error('Erreur lors de la récupération des notifications: ' + error.message);
  }
}