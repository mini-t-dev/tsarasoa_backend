// services/notification.service.js
const { Notification } = require("../models");

/**
 * Crée une notification et l'enregistre en base de données.
 * @param {object} notificationData - Les données de la notification.
 * @returns {Promise<object>} La notification créée.
 */
const creerNotification = async (notificationData) => {
  try {
    const notification = await Notification.create({
      id_employe: notificationData.id_employe || null, // null = notification générale
      titre: notificationData.titre,
      message: notificationData.message,
      type: notificationData.type,
      module: notificationData.module,
      donneesLiees: notificationData.donneesLiees || {},
    });
    console.log(`Notification créée : ${notification.titre}`);
    return notification; // ✅ IMPORTANT : on retourne la notification
  } catch (error) {
    console.error("Erreur lors de la création de la notification :", error);
    return error;
  }
};

/**
 * Notifie les responsables RH d'une nouvelle demande de congé en attente.
 * @param {object} conge - L'objet congé qui vient d'être créé.
 * @param {object} employe - L'objet employé qui a fait la demande.
 * @returns {Promise<object>} La notification créée.
 */
const notifierDemandeCongeEnAttente = async (conge, employe) => {
  return await creerNotification({
    titre: "Nouvelle demande de congé",
    message: `${employe.prenom} ${employe.nom} a demandé un congé du ${conge.date_debut} au ${conge.date_fin}.`,
    type: "warning",
    module: "RH",
    donneesLiees: {
      route: `/rh/conges/${conge.id}/details`, // Route vers la demande spécifique
      id_conge: conge.id,
    },
  });
};

/**
 * Notifie qu'un nouvel employé a été ajouté.
 * @param {object} employe - L'objet employé qui vient d'être créé.
 * @returns {Promise<object>} La notification créée.
 */
const notifierNouvelEmploye = async (employe) => {
  return await creerNotification({
    titre: "Nouvel employé ajouté",
    message: `Bienvenue à ${employe.prenom} ${employe.nom} dans l'équipe !`,
    type: "success",
    module: "RH",
    donneesLiees: {
      route: `/rh/employes/${employe.id}/profil`,
      id_employe: employe.id,
    },
  });
};

const notifierDemandeApprovisionnement = async (supplyRequest) => {
  try {
    const notification = await Notification.create({
      titre: "Nouvelle demande d'approvisionnement",
      message: `Une nouvelle demande pour ${supplyRequest.quantite_demandee} unités de ${supplyRequest.produit_nom} a été soumise.`,
      type: "info",
      module: "Bar",
      id_lie: supplyRequest.id,
      lu: false,
      date_creation: new Date(),
    });

    return notification;
  } catch (error) {
    console.error("Erreur lors de la création de la notification:", error);
    throw error;
  }
};

const notifierPlanApprovisionnementBar = async (supplyPlan) => {
  try {
    const notification = await Notification.create({
      titre: "Nouveau plan d'approvisionnement du bar",
      message: `Un nouveau plan d'approvisionnement de type ${supplyPlan.type} pour la période ${supplyPlan.periode} a été créé pour le bar.`,
      type: "info",
      module: "Bar",
      id_lie: supplyPlan.id,
      lu: false,
      date_creation: new Date(),
    });

    return notification;
  } catch (error) {
    console.error(
      "Erreur lors de la création de la notification de plan d'approvisionnement du bar:",
      error
    );
    throw error;
  }
};

const notifierDemandeStock = async (demandeStock) => {
  try {
    const notification = await Notification.create({
      titre: "Nouvelle demande de stock",
      message: `Une nouvelle demande de ${demandeStock.quantite_demandee} unités de ${demandeStock.produit_nom} a été soumise par ${demandeStock.demandeur}.`,
      type: "info",
      id_lie: demandeStock.id,
      module: "Cuisine",
      lu: false,
      date_creation: new Date(),
    });

    return notification;
  } catch (error) {
    console.error(
      "Erreur lors de la création de la notification de demande de stock:",
      error
    );
    throw error;
  }
};

const notifierPlanApprovisionnement = async (supplyPlan) => {
  try {
    const notification = await Notification.create({
      titre: "Nouveau plan d'approvisionnement",
      message: `Un nouveau plan d'approvisionnement de type ${supplyPlan.type} pour la période ${supplyPlan.periode} a été créé.`,
      type: "info",
      module: "Cuisine",
      id_lie: supplyPlan.id,
      lu: false,
      date_creation: new Date(),
    });

    return notification;
  } catch (error) {
    console.error(
      "Erreur lors de la création de la notification de plan d'approvisionnement:",
      error
    );
    throw error;
  }
};

module.exports = {
  creerNotification,
  notifierDemandeCongeEnAttente,
  notifierNouvelEmploye,
  notifierDemandeApprovisionnement,
  notifierDemandeStock,
  notifierPlanApprovisionnement,
  notifierPlanApprovisionnementBar,
};
