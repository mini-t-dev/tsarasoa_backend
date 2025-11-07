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

module.exports = {
  creerNotification,
  notifierDemandeCongeEnAttente,
  notifierNouvelEmploye,
};
