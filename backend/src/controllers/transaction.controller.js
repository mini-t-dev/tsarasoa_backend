const db = require("../models");
console.log("DB Models:", Object.keys(db)); // Log pour voir les modèles disponibles
const { Op } = require("sequelize");

const { fn, col, literal } = require("sequelize");

const Chambre = db.chambres;
const Client = db.clients;
const Transaction = db.transaction;
const JournalComptable = db.journalComptable;
const Reservation = db.reservations;
const Module = db.module;
// exports.newTransaction = async (req, res) => {
//   const t = await Transaction.sequelize.transaction(); // début transaction SQL
//   try {
//     const {
//       type,
//       montant,
//       date_transaction,
//       description,
//       module,
//       mode_paiement,
//     } = req.body;

//     if (!type || !montant || !module || !mode_paiement) {
//       return res.status(400).json({
//         error: "Champs requis : type, montant, module, mode_paiement",
//       });
//     }

//     // Création de la transaction
//     const newT = await Transaction.create(
//       {
//         type,
//         montant,
//         date_transaction: date_transaction || new Date(),
//         description: description || "",
//         module,
//         mode_paiement,
//       },
//       { transaction: t }
//     );

//     // Déterminer les comptes
//     const comptePaiement = getComptePaiement(mode_paiement);
//     const libelle = description || "Transaction auto";

//     let compteDebit, compteCredit;

//     if (type === "entree") {
//       compteDebit = comptePaiement;
//       compteCredit = "706000"; // produits / ventes
//     } else if (type === "sortie") {
//       compteDebit = "6xx000"; // charges générales
//       compteCredit = comptePaiement;
//     } else {
//       throw new Error("Type invalide (doit être 'entrée' ou 'sortie')");
//     }

//     const numero_piece = `TX${newT.id}`;

//     await JournalComptable.create(
//       {
//         date: newT.date_transaction,
//         numero_piece,
//         compte: compteDebit,
//         libelle,
//         debit: montant,
//         credit: 0,
//         transaction_id: newT.id,
//         type_ecriture: "auto",
//       },
//       { transaction: t }
//     );

//     // Écriture crédit
//     await JournalComptable.create(
//       {
//         date: newT.date_transaction,
//         numero_piece,
//         compte: compteCredit,
//         libelle,
//         debit: 0,
//         credit: montant,
//         transaction_id: newT.id,
//         type_ecriture: "auto",
//       },
//       { transaction: t }
//     );

//     await t.commit();

//     return res.status(201).json({
//       message: "Transaction + écritures comptables créées",
//       data: newT,
//     });
//   } catch (error) {
//     await t.rollback();
//     console.error("Erreur création transaction :", error);
//     return res.status(500).json({ error: error.message });
//   }
// };

exports.newTransaction = async (req, res) => {
  const t = await Transaction.sequelize.transaction(); // début transaction SQL
  try {
    const {
      type,
      montant,
      date_transaction,
      description,
      module_id, // ✅ maintenant c'est un ID venant du front
      mode_paiement,
    } = req.body;

    if (!type || !montant || !module_id || !mode_paiement) {
      return res.status(400).json({
        error: "Champs requis : type, montant, module_id, mode_paiement",
      });
    }

    // Vérifier si le module existe
    const module = await Module.findByPk(module_id);
    if (!module) {
      return res.status(404).json({ error: "Module introuvable" });
    }

    // Création de la transaction
    const newT = await Transaction.create(
      {
        type,
        montant,
        date_transaction: date_transaction || new Date(),
        description: description || "",
        module_id, // ✅ on stocke bien la FK
        mode_paiement,
      },
      { transaction: t }
    );

    // Déterminer les comptes
    const comptePaiement = getComptePaiement(mode_paiement);
    const libelle = description || `Transaction ${module.name}`;

    let compteDebit, compteCredit;

    if (type === "entree") {
      compteDebit = comptePaiement;
      compteCredit = "706000"; // Produits / ventes
    } else if (type === "sortie") {
      compteDebit = "6xx000"; // Charges générales
      compteCredit = comptePaiement;
    } else {
      throw new Error("Type invalide (doit être 'entree' ou 'sortie')");
    }

    const numero_piece = `TX${newT.id}`;

    // Écriture débit
    await JournalComptable.create(
      {
        date: newT.date_transaction,
        numero_piece,
        compte: compteDebit,
        libelle,
        debit: montant,
        credit: 0,
        transaction_id: newT.id,
        type_ecriture: "auto",
      },
      { transaction: t }
    );

    // Écriture crédit
    await JournalComptable.create(
      {
        date: newT.date_transaction,
        numero_piece,
        compte: compteCredit,
        libelle,
        debit: 0,
        credit: montant,
        transaction_id: newT.id,
        type_ecriture: "auto",
      },
      { transaction: t }
    );

    await t.commit();

    return res.status(201).json({
      message: "Transaction + écritures comptables créées",
      data: newT,
    });
  } catch (error) {
    await t.rollback();
    console.error("Erreur création transaction :", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const { idtransaction } = req.params;
    const transactionBefore = await Transaction.findByPk(idtransaction);
    if (!transactionBefore) {
      return res.status(404).json({ error: "No transaction found" });
    }
    await Transaction.update(req.body, { where: { id: idtransaction } });
    return res.status(200).json({ message: "Transaction updated" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: error.message });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.body;
    const deleted = await Transaction.destroy({
      where: { id: id },
    });
    if (!deleted) {
      return res.status(404).json({ error: "No transaction found" });
    }
    return res.status(200).json({ message: "Transaction deleted" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: error.message });
  }
};

// exports.getAllTransactions = async (req, res) => {
//   try {
//     const transactions = await Transaction.findAll({
//       order: [["date_transaction", "DESC"]],
//     });
//     console.log("Got transaction", transactions.length);
//     return res.status(200).json(transactions);
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({ error: error.message });
//   }
// };

exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      order: [["date_transaction", "DESC"]],
      include: [
        {
          model: Module, // la table Module
          as: "module", // nom de l'association dans Sequelize
          attributes: ["id", "name", "annee", "mois", "montant"], // infos exposées
        },
      ],
    });

    if (!transactions || transactions.length === 0) {
      return res.status(404).json({ message: "Aucune transaction trouvée." });
    }

    console.log("Got transactions:", transactions.length);
    return res.status(200).json(transactions);
  } catch (error) {
    console.error("Erreur lors de la récupération des transactions:", error);
    return res
      .status(500)
      .json({ error: "Erreur serveur, réessayez plus tard." });
  }
};

exports.getTenLastTransactions = async (req, res) => {
  try {
    const tenLastTransaction = await Transaction.findAll({
      order: [["createdAt", "DESC"]],
      limit: 10,
      include: [
        {
          model: Module, // Relation définie dans tes associations
          as: "module", // à adapter selon ton association
          attributes: ["id", "name", "annee", "mois", "montant"], // ce que tu veux exposer
        },
      ],
    });

    return res.status(200).json(tenLastTransaction);
  } catch (error) {
    console.error("Erreur getTenLastTransactions:", error);
    return res.status(500).json({ error: error.message });
  }
};

// exports.getTenLastTransactions = async (req, res) => {
//   try {
//     const tenLastTransaction = await Transaction.findAll({
//       order: [["createdAt", "DESC"]],
//       limit: 10,
//     });

//     return res.status(200).json(tenLastTransaction);
//   } catch (error) {
//     console.error("Erreur getTenLastTransactions:", error);
//     return res.status(500).json({ error: error.message });
//   }
// };

// exports.getTransactionStats = async (req, res) => {
//   try {
//     const { annee, mois, jour, details } = req.query;

//     if (!annee) {
//       return res
//         .status(400)
//         .json({ error: "Le paramètre 'annee' est requis." });
//     }

//     const year = parseInt(annee);
//     const month = mois ? parseInt(mois) : null;
//     const day = jour ? parseInt(jour) : null;

//     // Construction du filtre de date
//     let dateStart, dateEnd;
//     if (year && month && day) {
//       dateStart = new Date(year, month - 1, day, 0, 0, 0);
//       dateEnd = new Date(year, month - 1, day, 23, 59, 59);
//     } else if (year && month) {
//       dateStart = new Date(year, month - 1, 1);
//       dateEnd = new Date(year, month, 1);
//     } else {
//       dateStart = new Date(year, 0, 1);
//       dateEnd = new Date(year + 1, 0, 1);
//     }

//     const dateFilter = {
//       date_transaction: {
//         [Op.gte]: dateStart,
//         [Op.lt]: dateEnd,
//       },
//     };

//     // Sommes globales
//     const totalEntree = await Transaction.sum("montant", {
//       where: { type: "entree", ...dateFilter },
//     });

//     const totalSortie = await Transaction.sum("montant", {
//       where: { type: "sortie", ...dateFilter },
//     });

//     const solde = (totalEntree || 0) - (totalSortie || 0);

//     // Par module
//     const modules = ["rh", "cuisine", "chantier", "booking", "autres"];
//     const parModule = {};
//     const where = {};

//     if (annee) where.annee = annee;
//     if (mois) where.mois = mois;

//     for (const mod of modules) {
//       const entree = await Transaction.sum("montant", {
//         where: { module: mod, type: "entree", ...dateFilter },
//       });
//       const sortie = await Transaction.sum("montant", {
//         where: { module: mod, type: "sortie", ...dateFilter },
//       });

//       const t = await Transaction.findAll({
//         where: { module: mod, ...dateFilter },
//       });

//       // const recent_expense= await Transaction.fi

//       where.module = mod;
//       const budgets = await Module.findAll({
//         where,
//         order: [
//           ["annee", "DESC"],
//           ["mois", "DESC"],
//         ],
//       });
//       parModule[mod] = {
//         entree: entree || 0,
//         sortie: sortie || 0,
//         total_transaction: t.length || 0,
//         solde: (entree || 0) - (sortie || 0),
//         budgets: budgets[0] || {},
//         recent_expense: t.slice(0, 10),
//       };
//     }

//     // Liste détaillée (si demandée)
//     let transactions = [];
//     if (details === "true") {
//       transactions = await Transaction.findAll({
//         where: dateFilter,
//         order: [["date_transaction", "ASC"]],
//       });
//     }

//     // get all chamber in the hotels

//     const chambreStatus = ["available", "occupied", "maintenance"];

//     const countChambreStatus = {};

//     for (const status of chambreStatus) {
//       const count = await Chambre.count({
//         where: { statut: status },
//       });
//       countChambreStatus[status] = count;
//     }

//     const totalNumberChamber = await Chambre.count();
//     const revenuParTypeChambre = await getStatsParTypeChambre(
//       dateStart,
//       dateEnd
//     );

//     const performance_par_chambre = await getPerformanceParTypeChambre(
//       dateStart,
//       dateEnd
//     );

//     // const { module } = req.query;
//     console.log(
//       "revenu par type chambre",
//       dateStart,
//       dateEnd,
//       revenuParTypeChambre
//     );
//     // Réponse finale
//     return res.status(200).json({
//       filtre: { annee: year, mois: month || null, jour: day || null },
//       total_entree: totalEntree || 0,
//       total_sortie: totalSortie || 0,
//       solde,
//       par_module: parModule,
//       details: transactions,

//       total_chambre: totalNumberChamber,
//       chambre_par_status: countChambreStatus,
//       revenu_par_type_chambre: revenuParTypeChambre,
//       performance_par_chambre,
//     });
//   } catch (error) {
//     console.error("Erreur getTransactionStats:", error);
//     return res.status(500).json({ error: error.message });
//   }
// };

// =======================================modification apres creation de modules=================//const { Op } = require("sequelize");

exports.getTransactionStats = async (req, res) => {
  try {
    const { annee, mois, jour, details } = req.query;

    if (!annee) {
      return res
        .status(400)
        .json({ error: "Le paramètre 'annee' est requis." });
    }

    const year = parseInt(annee);
    const month = mois ? parseInt(mois) : null;
    const day = jour ? parseInt(jour) : null;

    // Construction du filtre de date
    let dateStart, dateEnd;
    if (year && month && day) {
      dateStart = new Date(year, month - 1, day, 0, 0, 0);
      dateEnd = new Date(year, month - 1, day, 23, 59, 59);
    } else if (year && month) {
      dateStart = new Date(year, month - 1, 1);
      dateEnd = new Date(year, month, 1);
    } else {
      dateStart = new Date(year, 0, 1);
      dateEnd = new Date(year + 1, 0, 1);
    }

    const dateFilter = {
      date_transaction: {
        [Op.gte]: dateStart,
        [Op.lt]: dateEnd,
      },
    };

    // Sommes globales
    const totalEntree = await Transaction.sum("montant", {
      where: { type: "entree", ...dateFilter },
    });

    const totalSortie = await Transaction.sum("montant", {
      where: { type: "sortie", ...dateFilter },
    });

    const solde = (totalEntree || 0) - (totalSortie || 0);

    // Récupérer tous les modules en DB
    const allModules = await Module.findAll();

    const parModule = {};
    for (const mod of allModules) {
      console.log("module", mod);
      const entree = await Transaction.sum("montant", {
        where: { module_id: mod.id, type: "entree", ...dateFilter },
      });
      const sortie = await Transaction.sum("montant", {
        where: { module_id: mod.id, type: "sortie", ...dateFilter },
      });

      const t = await Transaction.findAll({
        where: { module_id: mod.id, ...dateFilter },
        limit: 10, // on limite déjà à 10 transactions
        order: [["date_transaction", "DESC"]],
      });

      // Récupérer le dernier budget du module (par annee + mois)
      const budget = await Module.findOne({
        where: {
          id: mod.id,
          ...(annee && { annee }),
          ...(mois && { mois }),
        },
        order: [
          ["annee", "DESC"],
          ["mois", "DESC"],
        ],
      });

      parModule[mod.name] = {
        entree: entree || 0,
        sortie: sortie || 0,
        total_transaction: t.length || 0,
        solde: (entree || 0) - (sortie || 0),
        budgets: budget || {},
        recent_expense: t,
        description: mod.description,
      };
    }

    // Liste détaillée (si demandée)
    let transactions = [];

    if (details === "true") {
      transactions = await Transaction.findAll({
        where: dateFilter,
        include: [{ model: Module, as: "module" }], // ⚠️ préciser 'as'
        order: [["date_transaction", "ASC"]],
      });
    }

    // Stats des chambres
    const chambreStatus = ["available", "occupied", "maintenance"];
    const countChambreStatus = {};

    for (const status of chambreStatus) {
      const count = await Chambre.count({
        where: { statut: status },
      });
      countChambreStatus[status] = count;
    }

    const totalNumberChamber = await Chambre.count();
    const revenuParTypeChambre = await getStatsParTypeChambre(
      dateStart,
      dateEnd
    );
    const performance_par_chambre = await getPerformanceParTypeChambre(
      dateStart,
      dateEnd
    );

    console.log(
      "==========================data to send =============================="
    );
    console.log("\n\n\n\n\n\n\n\n\n\n\n");
    console.log({
      filtre: { annee: year, mois: month || null, jour: day || null },
      total_entree: totalEntree || 0,
      total_sortie: totalSortie || 0,
      solde,
      par_module: parModule,
      details: transactions,

      total_chambre: totalNumberChamber,
      chambre_par_status: countChambreStatus,
      revenu_par_type_chambre: revenuParTypeChambre,
      performance_par_chambre,
    });

    console.log("\n\n\n\n\n\n\n\n\n\n\n");
    console.log(
      "==========================data to send =============================="
    );

    // Réponse finale
    return res.status(200).json({
      filtre: { annee: year, mois: month || null, jour: day || null },
      total_entree: totalEntree || 0,
      total_sortie: totalSortie || 0,
      solde,
      par_module: parModule,
      details: transactions,

      total_chambre: totalNumberChamber,
      chambre_par_status: countChambreStatus,
      revenu_par_type_chambre: revenuParTypeChambre,
      performance_par_chambre,
    });
  } catch (error) {
    console.error("Erreur getTransactionStats:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getTenLastReservation = async (req, res) => {
  try {
    console.log("===============================================+++++++++>>>");
    const reservations = await Reservation.findAll({
      order: [["createdAt", "DESC"]],
      limit: 10,
      include: [
        {
          model: Client,
          as: "client", // doit correspondre à l'alias défini dans l'association
          // attributes: ["id", "nom", "prenom", "email"], // adapte selon ton modèle Client
        },
        {
          model: Chambre,
          as: "chambre", // pareil ici
          // attributes: ["id", "numero", "type", "prix"], // adapte selon ton modèle Chambre
        },
      ],
    });

    return res.status(200).json(reservations);
  } catch (error) {
    console.log(error);
    return res.status(500).json(error);
  }
};

function getComptePaiement(mode_paiement) {
  switch (mode_paiement) {
    case "MVola":
      return "514100";
    case "OrangeMoney":
      return "514200";
    case "espece":
      return "530000";
    case "cheque":
      return "511000";
    case "carte_bancaire":
    case "virement_bancaire":
    default:
      return "512000"; // banque
  }
}

async function getStatsParTypeChambre(dateStart = null, dateEnd = null) {
  const whereClause = {
    statut: "confirme",
  };

  if (dateStart && dateEnd) {
    whereClause.date_debut = { [Op.gte]: dateStart };
    whereClause.date_fin = { [Op.lte]: dateEnd };
  }

  const result = await Reservation.findAll({
    attributes: [
      [col("chambre.type"), "type"],
      [fn("COUNT", col("reservation.id")), "nuitees"],
      [
        fn("SUM", literal("DATEDIFF(date_fin, date_debut) * chambre.price")),
        "revenu_total",
      ],
    ],
    include: [
      {
        model: Chambre,
        attributes: [],
      },
    ],
    where: whereClause,
    group: ["chambre.type"],
  });

  return result.map((item) => item.get({ plain: true }));
}

exports.getAlertsAndPerformance = async (dateStart, dateEnd) => {
  const objectifs = {
    tauxOccupation: 70, // en %
    revpar: 90, // Ar par chambre
  };

  // 1. Dépense maintenance (module chantier)
  const depenseChantier = await Transaction.sum("montant", {
    where: {
      type: "sortie",
      module: "chantier",
      date_transaction: {
        [Op.gte]: dateStart,
        [Op.lt]: dateEnd,
      },
    },
  });

  // 2. Module maintenance (chantier)
  const budgetChantier = await require("./getModules")({
    annee: dateStart.getFullYear(),
    mois: dateStart.getMonth() + 1,
    module: "chantier",
  });

  const budgetValue =
    budgetChantier.find((b) => b.mois !== 0)?.montant ||
    budgetChantier.find((b) => b.mois === 0)?.montant ||
    0;

  const budgetDepasse = budgetValue && depenseChantier > budgetValue;
  const depassementPercent = budgetValue
    ? Math.round(((depenseChantier - budgetValue) / budgetValue) * 100)
    : 0;

  // 3. Recherche de travaux spécifiques (dans la description)
  const travaux = await Transaction.findOne({
    where: {
      module: "chantier",
      type: "sortie",
      description: { [Op.like]: "%chambre 301%" },
      date_transaction: {
        [Op.gte]: dateStart,
        [Op.lt]: dateEnd,
      },
    },
  });

  // 4. Taux d’occupation
  const nuitées = await Reservation.findAll({
    where: {
      // statut: "confirme",
      // date_debut: { [Op.gte]: dateStart },
      // date_fin: { [Op.lte]: dateEnd },
    },
    attributes: [
      [fn("SUM", literal("DATEDIFF(date_fin, date_debut)")), "total_nuitees"],
    ],
    raw: true,
  });

  const totalChambres = await Chambre.count();

  const daysInMonth = Math.floor((dateEnd - dateStart) / (1000 * 60 * 60 * 24));
  const totalNuitsDispo = totalChambres * daysInMonth;
  const nuitesOccupees = parseInt(nuitées[0]?.total_nuitees || "0");

  const tauxOccupation = totalNuitsDispo
    ? Math.round((nuitesOccupees / totalNuitsDispo) * 100)
    : 0;

  const variationTaux = tauxOccupation - objectifs.tauxOccupation;

  // 5. RevPAR
  const revenuChambre = await Reservation.findAll({
    where: {
      statut: "confirme",
      date_debut: { [Op.gte]: dateStart },
      date_fin: { [Op.lte]: dateEnd },
    },
    include: [
      {
        model: Chambre,
        attributes: [],
      },
    ],
    attributes: [
      [
        fn("SUM", literal("DATEDIFF(date_fin, date_debut) * chambre.price")),
        "revenu",
      ],
    ],
    raw: true,
  });

  const revpar = totalChambres
    ? parseFloat(revenuChambre[0]?.revenu || 0) / totalChambres
    : 0;

  return {
    budget_maintenance: budgetDepasse
      ? `Module maintenance dépassé (+${depassementPercent}%)`
      : null,

    travaux_specifiques: travaux
      ? `Travaux chambre 301 (+${depassementPercent}%)`
      : null,

    taux_occupation: {
      valeur: tauxOccupation,
      variation: variationTaux,
      alerte:
        variationTaux < 0
          ? "en dessous de l’objectif"
          : variationTaux > 0
          ? "au-dessus de l’objectif"
          : "objectif atteint",
    },

    revpar: {
      valeur: parseFloat(revpar.toFixed(1)),
      objectif: objectifs.revpar,
      atteint: revpar >= objectifs.revpar,
    },
  };
};

// exports.getDashboardStatsFromCaisse = async (req, res) => {
//   try {
//     const { annee, mois } = req.query;

//     if (!annee) {
//       return res
//         .status(400)
//         .json({ error: "Le paramètre 'annee' est requis." });
//     }

//     const year = parseInt(annee);
//     const month = mois ? parseInt(mois) : null;

//     // Construction du filtre de date
//     let dateStart, dateEnd;
//     if (year && month) {
//       dateStart = new Date(year, month - 1, 1);
//       dateEnd = new Date(year, month, 1);
//     } else {
//       dateStart = new Date(year, 0, 1);
//       dateEnd = new Date(year + 1, 0, 1);
//     }
//     const dateFilter = {
//       date_transaction: {
//         [Op.gte]: dateStart,
//         [Op.lt]: dateEnd,
//       },
//     };
//     const totalEntree = await Transaction.sum("montant", {
//       where: { type: "entree", ...dateFilter },
//     });

//     const totalSortie = await Transaction.sum("montant", {
//       where: { type: "sortie", ...dateFilter },
//     });

//     return res
//       .status(200)
//       .json({ totalEntree: totalEntree || 0, totalSortie: totalSortie || 0 });
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json(error);
//   }
// };

exports.getDashboardStatsFromCaisse = async (req, res) => {
  try {
    // Déterminer le début et la fin de la journée actuelle
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const dateFilter = {
      date_transaction: {
        [Op.gte]: startOfDay,
        [Op.lte]: endOfDay,
      },
    };

    const totalEntree = await Transaction.sum("montant", {
      where: { type: "entree", ...dateFilter },
    });

    const totalSortie = await Transaction.sum("montant", {
      where: { type: "sortie", ...dateFilter },
    });

    return res.status(200).json({
      totalEntree: totalEntree || 0,
      totalSortie: totalSortie || 0,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Erreur serveur" });
  }
};

async function getPerformanceParTypeChambre(dateStart, dateEnd) {
  // Nombre total de chambres par type
  const chambres = await Chambre.findAll({
    attributes: [
      [col("type"), "type"],
      [fn("COUNT", "*"), "total_chambres"],
      [fn("AVG", col("price")), "prix_moyen"],
    ],
    group: ["type"],
    raw: true,
  });

  // Nuitées & revenus par type de chambre
  const stats = await Reservation.findAll({
    attributes: [
      [col("chambre.type"), "type"],
      [fn("SUM", literal("DATEDIFF(date_fin, date_debut)")), "nuitees_vendues"],
      [
        fn("SUM", literal("DATEDIFF(date_fin, date_debut) * chambre.price")),
        "revenu_total",
      ],
    ],
    include: [
      {
        model: Chambre,
        attributes: [],
      },
    ],
    where: {
      statut: "confirme",
      date_debut: { [Op.gte]: dateStart },
      date_fin: { [Op.lte]: dateEnd },
    },
    group: ["chambre.type"],
    raw: true,
  });

  // Nombre total de jours dans la période
  const daysInPeriod = Math.floor(
    (dateEnd - dateStart) / (1000 * 60 * 60 * 24)
  );

  // Fusionner les deux tableaux
  return chambres.map((c) => {
    const s = stats.find((x) => x.type === c.type) || {
      nuitees_vendues: 0,
      revenu_total: 0,
    };

    const totalNuitsDisponibles = c.total_chambres * daysInPeriod;
    const tauxOccupation = totalNuitsDisponibles
      ? Math.round((s.nuitees_vendues / totalNuitsDisponibles) * 100)
      : 0;

    const prixMoyen = s.nuitees_vendues
      ? parseFloat(s.revenu_total) / parseFloat(s.nuitees_vendues)
      : parseFloat(c.prix_moyen);

    return {
      type: c.type,
      nombre_chambres: parseInt(c.total_chambres),
      revenu_total: parseFloat(s.revenu_total).toFixed(2),
      taux_occupation: tauxOccupation,
      prix_moyen: parseFloat(prixMoyen.toFixed(2)),
      nuitees_vendues: parseInt(s.nuitees_vendues),
    };
  });
}
