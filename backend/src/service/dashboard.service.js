const db = require("../models");
const Employe = db.employes;
const Pointage = db.pointages;
const Conge = db.conges;
const DemandeStock = db.demandesStock;
const Reservation = db.reservations;
const { Op } = db.Sequelize;

// async function getDashboardNotificationsData() {
//     // Toutes les requêtes et calculs de notifications
//     const today = new Date();
//     const todayDate = today.toISOString().split('T')[0]; // Format YYYY-MM-DD
//     const hier = new Date();
//     hier.setDate(hier.getDate() - 1);

//     // Fonction helper pour calculer le temps écoulé
//     const getTimeAgo = (date) => {
//         const now = new Date();
//         const diffInMinutes = Math.floor((now - new Date(date)) / (1000 * 60));

//         if (diffInMinutes < 60) {
//             return `Il y a ${diffInMinutes}min`;
//         } else if (diffInMinutes < 1440) { // moins de 24h
//             const hours = Math.floor(diffInMinutes / 60);
//             return `Il y a ${hours}h`;
//         } else {
//             const days = Math.floor(diffInMinutes / 1440);
//             return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
//         }
//     };

//     const notifications = [];

//     // ========== NOTIFICATIONS STOCK ==========

//     // 1. Demandes de stock urgentes en attente
//     const demandesUrgentesStock = await DemandeStock.count({
//         where: {
//             statut: 'en_attente',
//             priorite: 'urgente'
//         }
//     });

//     if (demandesUrgentesStock > 0) {
//         notifications.push({
//             id: "stock_demandes_urgentes",
//             type: "error",
//             module: "Stock",
//             titre: "Demandes urgentes en attente",
//             message: `${demandesUrgentesStock} demande(s) de stock urgente(s) nécessite(nt) votre attention`,
//             temps: "Maintenant",
//             icon: "alert-triangle",
//             color: "red",
//             route: "/stock/demandes?priorite=urgente&statut=en_attente"
//         });
//     }

//     // 2. Nouvelles demandes de stock aujourd'hui
//     const nouvellesDemandesStock = await DemandeStock.count({
//         where: {
//             createdAt: {
//                 [Op.gte]: new Date(today.setHours(0, 0, 0, 0))
//             }
//         }
//     });

//     if (nouvellesDemandesStock > 0) {
//         notifications.push({
//             id: "stock_nouvelles_demandes",
//             type: "info",
//             module: "Stock",
//             titre: "Nouvelles demandes de stock",
//             message: `${nouvellesDemandesStock} nouvelle(s) demande(s) de stock aujourd'hui`,
//             temps: "Aujourd'hui",
//             icon: "box",
//             color: "blue",
//             route: "/stock/demandes"
//         });
//     }

//     // 3. Demandes avec échéances proches (stock)
//     const dans3Jours = new Date();
//     dans3Jours.setDate(dans3Jours.getDate() + 3);

//     const demandesStockUrgentesParDate = await DemandeStock.count({
//         where: {
//             statut: {
//                 [Op.in]: ['en_attente', 'approuve', 'commande']
//             },
//             date_besoin: {
//                 [Op.between]: [todayDate, dans3Jours.toISOString().split('T')[0]]
//             }
//         }
//     });

//     if (demandesStockUrgentesParDate > 0) {
//         notifications.push({
//             id: "stock_echeances_proches",
//             type: "warning",
//             module: "Stock",
//             titre: "Échéances proches - Stock",
//             message: `${demandesStockUrgentesParDate} demande(s) nécessaire(s) dans les 3 prochains jours`,
//             temps: "Urgent",
//             icon: "calendar",
//             color: "orange",
//             route: "/stock/demandes?date_proche=true"
//         });
//     }

//     // ========== NOTIFICATIONS RH ==========

//     // 4. Demandes de congés en attente
//     const congesEnAttente = await Conge.count({
//         where: {
//             statut: 'en_attente'
//         }
//     });

//     if (congesEnAttente > 0) {
//         notifications.push({
//             id: "rh_conges_attente",
//             type: "warning",
//             module: "RH",
//             titre: "Demandes de congés en attente",
//             message: `${congesEnAttente} demande(s) de congé en attente d'approbation`,
//             temps: "Maintenant",
//             icon: "calendar",
//             color: "yellow",
//             route: "/rh/conges?statut=en_attente"
//         });
//     }

//     // 5. Nouveaux employés ajoutés récemment (dernières 48h)
//     const derniers2Jours = new Date();
//     derniers2Jours.setDate(derniers2Jours.getDate() - 2);

//     const nouveauxEmployes = await Employe.count({
//         where: {
//             created_at: {
//                 [Op.gte]: derniers2Jours
//             }
//         }
//     });

//     if (nouveauxEmployes > 0) {
//         notifications.push({
//             id: "rh_nouveaux_employes",
//             type: "success",
//             module: "RH",
//             titre: "Nouveaux employés",
//             message: `${nouveauxEmployes} nouvel(s) employé(s) ajouté(s) récemment`,
//             temps: "Derniers 2 jours",
//             icon: "user-plus",
//             color: "green",
//             route: "/rh/employes"
//         });
//     }

//     // 6. Employés absents aujourd'hui (pointage manquant)
//     const totalEmployesActifs = await Employe.count({
//         where: {
//             statut: 'actif'
//         }
//     });

//     const presentsAujourdhui = await Pointage.count({
//         where: {
//             date: todayDate,
//             heure_arrivee: {
//                 [Op.not]: null
//             }
//         }
//     });

//     const absentsAujourdhui = totalEmployesActifs - presentsAujourdhui;

//     if (absentsAujourdhui > 0) {
//         notifications.push({
//             id: "rh_absences_aujourdhui",
//             type: "info",
//             module: "RH",
//             titre: "Absences du jour",
//             message: `${absentsAujourdhui} employé(s) absent(s) aujourd'hui`,
//             temps: "Aujourd'hui",
//             icon: "user-x",
//             color: "gray",
//             route: "/rh/pointages"
//         });
//     }

//     // ========== NOTIFICATIONS RÉSERVATIONS ==========

//     // 7. Réservations en attente de confirmation
//     const reservationsEnAttente = await Reservation.count({
//         where: {
//             statut: 'en_attente',
//             date_debut: {
//                 [Op.gte]: todayDate
//             }
//         }
//     });

//     if (reservationsEnAttente > 0) {
//         notifications.push({
//             id: "reservations_attente",
//             type: "warning",
//             module: "Réservations",
//             titre: "Réservations en attente",
//             message: `${reservationsEnAttente} réservation(s) en attente de confirmation`,
//             temps: "Maintenant",
//             icon: "clock",
//             color: "orange",
//             route: "/reservations?statut=en_attente"
//         });
//     }

//     // 8. Nouvelles réservations aujourd'hui
//     const nouvellesReservations = await Reservation.count({
//         where: {
//             createdAt: {
//                 [Op.gte]: new Date(today.setHours(0, 0, 0, 0))
//             }
//         }
//     });

//     if (nouvellesReservations > 0) {
//         notifications.push({
//             id: "reservations_nouvelles",
//             type: "info",
//             module: "Réservations",
//             titre: "Nouvelles réservations",
//             message: `${nouvellesReservations} nouvelle(s) réservation(s) aujourd'hui`,
//             temps: "Aujourd'hui",
//             icon: "calendar-plus",
//             color: "blue",
//             route: "/reservations"
//         });
//     }

//     // 9. Check-ins prévus aujourd'hui
//     const checkinsPrevusAujourdhui = await Reservation.count({
//         where: {
//             date_debut: todayDate,
//             statut: 'confirme'
//         }
//     });

//     if (checkinsPrevusAujourdhui > 0) {
//         notifications.push({
//             id: "reservations_checkins_aujourdhui",
//             type: "info",
//             module: "Réservations",
//             titre: "Check-ins prévus",
//             message: `${checkinsPrevusAujourdhui} arrivée(s) prévue(s) aujourd'hui`,
//             temps: "Aujourd'hui",
//             icon: "log-in",
//             color: "green",
//             route: "/reservations?date_debut=" + todayDate
//         });
//     }

//     // 10. Check-outs prévus aujourd'hui
//     const checkoutsPrevusAujourdhui = await Reservation.count({
//         where: {
//             date_fin: todayDate,
//             statut: 'confirme'
//         }
//     });

//     if (checkoutsPrevusAujourdhui > 0) {
//         notifications.push({
//             id: "reservations_checkouts_aujourdhui",
//             type: "info",
//             module: "Réservations",
//             titre: "Check-outs prévus",
//             message: `${checkoutsPrevusAujourdhui} départ(s) prévu(s) aujourd'hui`,
//             temps: "Aujourd'hui",
//             icon: "log-out",
//             color: "purple",
//             route: "/reservations?date_fin=" + todayDate
//         });
//     }

//     // 11. Réservations avec problèmes (annulées récemment)
//     const reservationsAnnulees = await Reservation.count({
//         where: {
//             statut: 'annule',
//             updatedAt: {
//                 [Op.gte]: hier
//             }
//         }
//     });

//     if (reservationsAnnulees > 0) {
//         notifications.push({
//             id: "reservations_annulees",
//             type: "error",
//             module: "Réservations",
//             titre: "Réservations annulées",
//             message: `${reservationsAnnulees} réservation(s) annulée(s) récemment`,
//             temps: "Dernières 24h",
//             icon: "x-circle",
//             color: "red",
//             route: "/reservations?statut=annule"
//         });
//     }

//     // ========== STATISTIQUES GÉNÉRALES ==========
//     const statistiques = {
//         stock: {
//             demandes_actives: await DemandeStock.count({
//                 where: {
//                     statut: {
//                         [Op.in]: ['en_attente', 'approuve', 'commande']
//                     }
//                 }
//             }),
//             demandes_urgentes: demandesUrgentesStock
//         },
//         rh: {
//             employes_actifs: totalEmployesActifs,
//             presents_aujourdhui: presentsAujourdhui,
//             conges_en_attente: congesEnAttente
//         },
//         reservations: {
//             en_attente: reservationsEnAttente,
//             checkins_aujourdhui: checkinsPrevusAujourdhui,
//             checkouts_aujourdhui: checkoutsPrevusAujourdhui
//         }
//     };

//     // Trier les notifications par priorité et urgence
//     const prioriteOrder = { 'error': 1, 'warning': 2, 'info': 3, 'success': 4 };
//     notifications.sort((a, b) => {
//         if (prioriteOrder[a.type] !== prioriteOrder[b.type]) {
//             return prioriteOrder[a.type] - prioriteOrder[b.type];
//         }
//         // Si même priorité, prioriser les notifications "Maintenant" et "Urgent"
//         if (a.temps === "Maintenant" || a.temps === "Urgent") return -1;
//         if (b.temps === "Maintenant" || b.temps === "Urgent") return 1;
//         return 0;
//     });

//     // Préparer la réponse finale
//     // const dashboardNotifications = {
//     //     notifications: notifications.slice(0, 10), // Limiter à 10 notifications max
//     //     statistiques,
//     //     resume: {
//     //         total_notifications: notifications.length,
//     //         notifications_critiques: notifications.filter(n => n.type === 'error').length,
//     //         notifications_avertissement: notifications.filter(n => n.type === 'warning').length,
//     //         modules_actifs: ['Stock', 'RH', 'Réservations']
//     //     },
//     //     meta: {
//     //         date_generation: today.toISOString(),
//     //         periode: todayDate,
//     //         derniere_mise_a_jour: new Date().toLocaleString('fr-FR')
//     //     }
//     // };

//     return {
//         notifications: notifications.slice(0, 10), // Limiter à 10 notifications max
//         statistiques,
//         resume: {
//             total_notifications: notifications.length,
//             notifications_critiques: notifications.filter(n => n.type === 'error').length,
//             notifications_avertissement: notifications.filter(n => n.type === 'warning').length,
//             modules_actifs: ['Stock', 'RH', 'Réservations']
//         },
//         meta: {
//             date_generation: today.toISOString(),
//             periode: todayDate,
//             derniere_mise_a_jour: new Date().toLocaleString('fr-FR')
//         }
//   };

// }

async function getDashboardNotificationsData() {
  try {
    // Récupérer les notifications non lues, soit générales (id_employe est null), soit pour l'utilisateur
    const notifications = await Notification.findAll({
      where: {
        lu: false,
      },
      order: [["createdAt", "DESC"]],
      limit: 10,
    });

    return notifications.map(formatNotificationForFrontend);
  } catch (error) {
    return error;
  }
}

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

module.exports = { getDashboardNotificationsData };
