const db = require("../models");
console.log("DB Models:", Object.keys(db)); // Log pour voir les modèles disponibles

const Facture = db.factures;
const Transaction = db.transaction;
const JournalComptable = db.journalComptable;
// const MaterialMovement = db.materiauMouvemant;
// Créer une nouvelle facture
exports.createFacture = async (req, res) => {
  try {
    const facture = await Facture.create(req.body);
    // Create corresponding transaction
    await Transaction.create({
      facture_id: facture.id,
      type: "entree",
      montant: facture.montant_ttc,
      description: `Facture #${facture.numero}`,
      date_transaction: facture.date_emission,
      reference: facture.numero,
    });
    res.status(201).json(facture);
  } catch (error) {
    console.error("Erreur de création:", error);
    res.status(400).json({ message: error.message });
  }
};
// Get toutes les factures
exports.getAllFactures = async (req, res) => {
  try {
    const factures = await Facture.findAll({
      include: [
        {
          model: db.clients,
          as: "client",
        },
      ],
    });
    res.json(factures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getFactureById = async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id, {
      include: [
        {
          model: db.clients,
          as: "client",
        },
      ],
    });
    if (!facture) {
      return res.status(404).json({ message: "Facture non trouvée" });
    }
    res.json(facture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.updateFacture = async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id);
    if (!facture) {
      return res.status(404).json({ message: "Facture non trouvée" });
    }
    await facture.update(req.body);
    res.json(facture);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
// Transaction Controllers
exports.createTransaction = async (req, res) => {
  try {
    console.log("Creating transaction with data:", req.body);

    const { type, montant, reference, description } = req.body;
    const transaction = await db.transaction.create({
      type,
      montant,
      reference,
      description: description || "Aucun",
    });

    // Create accounting journal entry
    // await JournalComptable.create({
    //   date: transaction.date_transaction,
    //   numero_piece: `TR-${transaction.id}`,
    //   compte: transaction.type === "entree" ? "512" : "411", // 512 pour banque, 411 pour clients
    //   libelle: transaction.description,
    //   debit: transaction.type === "entree" ? transaction.montant : 0,
    //   credit: transaction.type === "sortie" ? transaction.montant : 0,
    //   reference: transaction.reference,
    //   commentaire: `Transaction liée à ${transaction.description}`,
    // });

    res.status(201).json(transaction);
  } catch (error) {
    console.error("Erreur de création:", error);
    res.status(400).json({ message: error.message });
  }
};
// transaction
exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await db.transaction.findAll({
      include: [
        {
          model: db.factures,
          as: "facture",
          required: false,
        },
      ],
    });
    res.json(transactions);
  } catch (error) {
    console.error("Erreur lors de la récupération des transactions:", error);
    res.status(500).json({ message: error.message });
  }
};
// Accounting Journal Controllers
exports.getJournalComptable = async (req, res) => {
  try {
    const journal = await JournalComptable.findAll({
      order: [["date_operation", "ASC"]],
    });
    res.json(journal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getJournalByDate = async (req, res) => {
  try {
    const journal = await JournalComptable.findAll({
      where: {
        date_operation: req.params.date,
      },
    });
    res.json(journal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Financial Reports
exports.getRecettes = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const transactions = await Transaction.findAll({
      where: {
        type: "vente",
        date_transaction: {
          [db.Sequelize.Op.between]: [startDate, endDate],
        },
      },
    });
    const total = transactions.reduce(
      (sum, t) => sum + parseFloat(t.montant),
      0
    );
    res.json({ transactions, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDepenses = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const transactions = await Transaction.findAll({
      where: {
        type: "achat",
        date_transaction: {
          [db.Sequelize.Op.between]: [startDate, endDate],
        },
      },
    });
    const total = transactions.reduce(
      (sum, t) => sum + parseFloat(t.montant),
      0
    );
    res.json({ transactions, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Balance Sheet
exports.getBalance = async (req, res) => {
  try {
    const { date } = req.query;
    const journal = await JournalComptable.findAll({
      where: {
        date_operation: {
          [db.Sequelize.Op.lte]: date,
        },
      },
    });

    const balance = {
      recettes: journal
        .filter((entry) => entry.type_operation === "vente")
        .reduce((sum, entry) => sum + parseFloat(entry.montant), 0),
      depenses: journal
        .filter((entry) => entry.type_operation === "achat")
        .reduce((sum, entry) => sum + parseFloat(entry.montant), 0),
    };

    balance.solde = balance.recettes - balance.depenses;

    res.json(balance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// exports.stockDuJours = async (req, res) => {
//   try {
//     const volaNiditraMateriel = await MaterialMovement.findAll();

//     // const volaNiditraEpice = await Epice
//   } catch (error) {
//     console.log(error);
//     res.status(500).json(error);
//   }
// };

// export.getStockMovements

exports.getStats = async (req, res) => {
  try {
    const { annee, mois, jour, date_debut, date_fin } = req.query;
    
    let whereClause = {};
    
    // Si des dates spécifiques sont fournies
    if (date_debut && date_fin) {
      whereClause.date_transaction = {
        [db.Sequelize.Op.between]: [new Date(date_debut), new Date(date_fin)]
      };
    } else {
      // Sinon, utiliser les filtres individuels
      const conditions = [];
      
      if (annee) {
        conditions.push(db.Sequelize.where(
          db.Sequelize.fn('YEAR', db.Sequelize.col('date_transaction')), 
          annee
        ));
      }
      
      if (mois) {
        conditions.push(db.Sequelize.where(
          db.Sequelize.fn('MONTH', db.Sequelize.col('date_transaction')), 
          mois
        ));
      }
      
      if (jour) {
        conditions.push(db.Sequelize.where(
          db.Sequelize.fn('DAY', db.Sequelize.col('date_transaction')), 
          jour
        ));
      }
      
      if (conditions.length > 0) {
        whereClause[db.Sequelize.Op.and] = conditions;
      }
    }

    const transactions = await db.transaction.findAll({ where: whereClause });

    // Calcul des stats (même logique que précédemment)
    const stats = {
      totalRevenue: 0,
      totalExpenses: 0,
      transactionCount: transactions.length,
      averageTransaction: 0
    };

    transactions.forEach(transaction => {
      const amount = parseFloat(transaction.montant);
      if (['entree', 'vente', 'revenue'].includes(transaction.type)) {
        stats.totalRevenue += amount;
      } else if (['sortie', 'achat', 'expense'].includes(transaction.type)) {
        stats.totalExpenses += amount;
      }
    });

    stats.averageTransaction = stats.transactionCount > 0 
      ? (stats.totalRevenue + stats.totalExpenses) / stats.transactionCount 
      : 0;
    
    stats.netProfit = stats.totalRevenue - stats.totalExpenses;

    res.json(stats);
    
  } catch (error) {
    console.error('Error fetching accounting stats:', error);
    res.status(500).json({ message: 'Erreur serveur: ' + error.message });
  }
};