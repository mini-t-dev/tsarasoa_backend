// controllers/drinkProductController.js
const db = require("../models");
const DrinkProduct = db.BarStock;
const StockMovement = db.BarStockMouvement;

const { getIo } = require("../config/socket");
const {
  getDashboardNotificationsData,
} = require("../service/dashboard.service");

const { Op } = require("sequelize");

// Créer un nouveau produit
exports.create = async (req, res) => {
  try {
    const product = await DrinkProduct.create(req.body);
    res.status(201).json({
      success: true,
      message: "Produit créé avec succès",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la création du produit",
      error: error.message,
    });
  }
};

// Récupérer tous les produits
exports.findAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, categorie, statut } = req.query;
    const offset = (page - 1) * limit;

    // Construire les conditions de filtrage
    const where = {};
    if (categorie) where.categorie = categorie;
    if (statut) where.statut = statut;

    const products = await DrinkProduct.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["date_creation", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: products.rows,
      totalItems: products.count,
      totalPages: Math.ceil(products.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des produits",
      error: error.message,
    });
  }
};

// Récupérer un produit par ID
exports.findOne = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await DrinkProduct.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produit non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du produit",
      error: error.message,
    });
  }
};

// Mettre à jour un produit
exports.update = async (req, res) => {
  try {
    const { id } = req.params;

    const [updatedRows] = await DrinkProduct.update(req.body, {
      where: { id },
    });

    if (updatedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Produit non trouvé ou aucune modification apportée",
      });
    }

    const updatedProduct = await DrinkProduct.findByPk(id);
    res.status(200).json({
      success: true,
      message: "Produit mis à jour avec succès",
      data: updatedProduct,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour du produit",
      error: error.message,
    });
  }
};

// Supprimer un produit
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRows = await DrinkProduct.destroy({
      where: { id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Produit non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      message: "Produit supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du produit",
      error: error.message,
    });
  }
};

// Mettre à jour le stock d'un produit
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock_actuel } = req.body;

    if (!stock_actuel && stock_actuel !== 0) {
      return res.status(400).json({
        success: false,
        message: "Le stock actuel est requis",
      });
    }

    const product = await DrinkProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produit non trouvé",
      });
    }

    // Déterminer le statut basé sur le stock
    let statut = "disponible";
    if (stock_actuel <= 0) {
      statut = "rupture";
    } else if (stock_actuel <= product.stock_minimum) {
      statut = "alerte";
    }

    await product.update({
      stock_actuel,
      statut,
      date_modification: new Date(),
    });

    res.status(200).json({
      success: true,
      message: "Stock mis à jour avec succès",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour du stock",
      error: error.message,
    });
  }
};

// Récupérer les produits par catégorie
exports.findByCategory = async (req, res) => {
  try {
    const { categorie } = req.params;

    const products = await DrinkProduct.findAll({
      where: { categorie },
      order: [["nom", "ASC"]],
    });

    res.status(200).json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des produits par catégorie",
      error: error.message,
    });
  }
};

// Récupérer les produits en alerte ou en rupture
exports.getAlertes = async (req, res) => {
  try {
    const products = await DrinkProduct.findAll({
      where: {
        statut: ["alerte", "rupture"],
      },
      order: [
        ["statut", "DESC"],
        ["nom", "ASC"],
      ],
    });

    res.status(200).json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des alertes",
      error: error.message,
    });
  }
};

// Créer un nouveau mouvement de stock
exports.createMovement = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const {
      ingredient_id,
      fournisseur,
      type,
      quantite,
      motif,
      utilisateur,
      commentaire,
    } = req.body;

    const product = await DrinkProduct.findByPk(ingredient_id, { transaction });
    if (!product) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Produit non trouvé",
      });
    }

    const quantite_avant = parseFloat(product.stock_actuel);
    let quantite_apres;

    switch (type) {
      case "entree":
        quantite_apres = quantite_avant + parseFloat(quantite);
        break;
      case "sortie":
        quantite_apres = quantite_avant - parseFloat(quantite);
        if (quantite_apres < 0) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: "Stock insuffisant pour cette sortie",
          });
        }
        break;
      case "ajustement":
        quantite_apres = parseFloat(quantite);
        break;
      case "perte":
        quantite_apres = quantite_avant - parseFloat(quantite);
        if (quantite_apres < 0) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: "Stock insuffisant pour cette perte",
          });
        }
        break;
      default:
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: "Type de mouvement invalide",
        });
    }

    const movement = await StockMovement.create(
      {
        ingredient_id,
        type,
        quantite: parseFloat(quantite),
        quantite_avant,
        quantite_apres,
        motif,
        fournisseur,
        utilisateur,
        commentaire,
      },
      { transaction }
    );

    let nouveau_statut = "disponible";
    if (quantite_apres <= 0) {
      nouveau_statut = "rupture";
    } else if (quantite_apres <= product.stock_minimum) {
      nouveau_statut = "alerte";
    }

    // Mettre à jour le stock du produit
    await product.update(
      {
        stock_actuel: quantite_apres,
        statut: nouveau_statut,
        date_modification: new Date(),
      },
      { transaction }
    );

    await transaction.commit();

    // Récupérer le mouvement créé avec les données du produit
    const createdMovement = await StockMovement.findByPk(movement.id, {
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: ["id", "nom", "categorie", "unite"],
        },
      ],
    });
    const io = getIo();
    io.emit("notification", dashboardData.notifications);

    res.status(201).json({
      success: true,
      message: "Mouvement de stock créé avec succès",
      data: createdMovement,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Erreur lors de la création du mouvement de stock",
      error: error.message,
    });
  }
};

// Récupérer tous les mouvements de stock
exports.findAllMouvement = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      ingredient_id,
      utilisateur,
    } = req.query;

    const offset = (page - 1) * limit;

    // Construire les conditions de filtrage
    const where = {};
    if (type) where.type = type;
    if (ingredient_id) where.ingredient_id = ingredient_id;
    if (utilisateur) where.utilisateur = utilisateur;

    const movements = await StockMovement.findAndCountAll({
      where,
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: ["id", "nom", "categorie", "unite", "stock_actuel"],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["date_mouvement", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: movements.rows,
      totalItems: movements.count,
      totalPages: Math.ceil(movements.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des mouvements de stock",
      error: error.message,
    });
  }
};

// Récupérer l'aperçu complet du stock du bar
exports.getBarStockOverview = async (req, res) => {
  try {
    // 1. Statistiques générales
    const stats = await getGeneralStats();

    // 2. Alertes critiques de stock
    const alertesCritiques = await getCriticalStockAlerts();

    // 3. Top cocktails vendus (basé sur les mouvements de sortie)
    const topCocktailsVendus = await getTopSoldCocktails();

    // 4. Activité hebdomadaire
    const activiteHebdo = await getWeeklyActivity();

    const barStockOverview = {
      stats,
      alertesCritiques,
      topCocktailsVendus,
      activiteHebdo,
    };

    res.status(200).json({
      success: true,
      data: barStockOverview,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des statistiques",
      error: error.message,
    });
  }
};

// Fonction pour récupérer les statistiques générales
async function getGeneralStats() {
  try {
    const totalBoissons = await DrinkProduct.count();

    const alertesStock = await DrinkProduct.count({
      where: {
        [Op.or]: [
          { statut: "alerte" },
          db.sequelize.where(
            db.sequelize.col("stock_actuel"),
            Op.lt,
            db.sequelize.col("stock_minimum")
          ),
        ],
      },
    });

    const cocktailsDisponibles = await DrinkProduct.count({
      where: {
        type_boisson: "Alcoolisé",
        statut: "disponible",
      },
    });

    const temperatureCave = Math.round(Math.random() * 6 + 12);

    return {
      totalBoissons,
      alertesStock,
      cocktailsDisponibles,
      temperatureCave,
    };
  } catch (error) {
    throw new Error(
      "Erreur lors du calcul des statistiques générales: " + error.message
    );
  }
}

// Fonction pour récupérer les alertes critiques
async function getCriticalStockAlerts() {
  try {
    const products = await DrinkProduct.findAll({
      where: {
        [Op.or]: [
          db.sequelize.where(
            db.sequelize.col("stock_actuel"),
            Op.lt,
            db.sequelize.col("stock_minimum")
          ),
          { statut: "alerte" },
          {
            [Op.and]: [
              { statut: "disponible" },
              db.sequelize.where(
                db.sequelize.col("stock_actuel"),
                Op.lte,
                db.sequelize.literal("stock_minimum * 1.5")
              ),
            ],
          },
        ],
      },
      attributes: [
        "id",
        "nom",
        "stock_actuel",
        "stock_minimum",
        "unite",
        "statut",
        "categorie",
      ],
      order: [
        [
          db.sequelize.literal(
            `CASE 
              WHEN stock_actuel < stock_minimum THEN 1 
              WHEN statut = "alerte" THEN 2 
              ELSE 3 
            END`
          ),
          "ASC",
        ],
        ["stock_actuel", "ASC"],
      ],
    });

    return products.map((product) => {
      let niveau = "attention";

      if (
        parseFloat(product.stock_actuel) < parseFloat(product.stock_minimum)
      ) {
        niveau = "critique";
      } else if (
        product.statut === "alerte" ||
        parseFloat(product.stock_actuel) <= parseFloat(product.stock_minimum)
      ) {
        niveau = "faible";
      }

      return {
        id: product.id,
        nom: product.nom,
        stockActuel: parseFloat(product.stock_actuel),
        stockMinimum: parseFloat(product.stock_minimum),
        unite: product.unite,
        niveau,
        categorie: product.categorie,
      };
    });
  } catch (error) {
    throw new Error(
      "Erreur lors de la récupération des alertes critiques: " + error.message
    );
  }
}

// Fonction pour récupérer le top des cocktails vendus
async function getTopSoldCocktails() {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);

    const movements = await StockMovement.findAll({
      where: {
        type: "sortie",
        date_mouvement: {
          [Op.between]: [startDate, endDate],
        },
      },
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: ["id", "nom", "categorie", "prix_vente", "prix_unitaire"],
        },
      ],
    });

    // Grouper par produit et calculer les totaux
    const productSales = {};
    movements.forEach((movement) => {
      const productId = movement.drink_product.id;
      const quantite = parseFloat(movement.quantite);
      const prix = parseFloat(
        movement.drink_product.prix_vente ||
          movement.drink_product.prix_unitaire
      );

      if (!productSales[productId]) {
        productSales[productId] = {
          id: productId,
          nom: movement.drink_product.nom,
          categorie: movement.drink_product.categorie,
          quantiteVendue: 0,
          chiffreAffaires: 0,
        };
      }

      productSales[productId].quantiteVendue += quantite;
      productSales[productId].chiffreAffaires += quantite * prix;
    });

    // Convertir en array et trier par quantité vendue
    const topCocktails = Object.values(productSales)
      .sort((a, b) => b.quantiteVendue - a.quantiteVendue)
      .slice(0, 10) // Top 10
      .map((product) => ({
        ...product,
        quantiteVendue: Math.round(product.quantiteVendue * 100) / 100,
        chiffreAffaires: Math.round(product.chiffreAffaires * 100) / 100,
        evolution: Math.round((Math.random() - 0.5) * 40), // Simulation d'évolution -20% à +20%
      }));

    return topCocktails;
  } catch (error) {
    throw new Error(
      "Erreur lors de la récupération du top des cocktails: " + error.message
    );
  }
}

// Fonction pour récupérer l'activité hebdomadaire
async function getWeeklyActivity() {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7); // 7 derniers jours

    const activities = [];

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);

      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() + 1);

      // Compter les mouvements du jour
      const movements = await StockMovement.findAll({
        where: {
          date_mouvement: {
            [Op.between]: [currentDate, nextDate],
          },
        },
        include: [
          {
            model: DrinkProduct,
            as: "drink_product",
            attributes: ["prix_unitaire", "prix_vente"],
          },
        ],
      });

      const nombreMouvements = movements.length;
      let valeurMouvements = 0;

      movements.forEach((movement) => {
        const quantite = parseFloat(movement.quantite);
        const prix = parseFloat(
          movement.drink_product.prix_vente ||
            movement.drink_product.prix_unitaire
        );

        if (movement.type === "sortie") {
          valeurMouvements += quantite * prix;
        } else if (movement.type === "entree") {
          valeurMouvements += quantite * prix * 0.7;
        }
      });

      activities.push({
        date: currentDate.toISOString().split("T")[0],
        nombreMouvements,
        valeurMouvements: Math.round(valeurMouvements * 100) / 100,
      });
    }

    return activities;
  } catch (error) {
    throw new Error(
      "Erreur lors de la récupération de l'activité hebdomadaire: " +
        error.message
    );
  }
}

// Récupérer uniquement les statistiques générales
exports.getGeneralStats = async (req, res) => {
  try {
    const stats = await getGeneralStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des statistiques générales",
      error: error.message,
    });
  }
};

// Récupérer uniquement les alertes critiques
exports.getCriticalAlerts = async (req, res) => {
  try {
    const alertes = await getCriticalStockAlerts();
    res.status(200).json({
      success: true,
      data: alertes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des alertes",
      error: error.message,
    });
  }
};

// Récupérer le top des ventes
exports.getTopSales = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const topCocktails = await getTopSoldCocktails(parseInt(days));
    res.status(200).json({
      success: true,
      data: topCocktails,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du top des ventes",
      error: error.message,
    });
  }
};

// Récupérer l'activité par période
exports.getActivity = async (req, res) => {
  try {
    const { days = 7 } = req.query;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(days));

    const activities = [];

    for (let i = 0; i < parseInt(days); i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);

      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() + 1);

      const movements = await StockMovement.count({
        where: {
          date_mouvement: {
            [Op.between]: [currentDate, nextDate],
          },
        },
      });

      const valeur = await StockMovement.sum("quantite", {
        where: {
          date_mouvement: {
            [Op.between]: [currentDate, nextDate],
          },
        },
      });

      activities.push({
        date: currentDate.toISOString().split("T")[0],
        nombreMouvements: movements || 0,
        valeurMouvements: Math.round((valeur || 0) * 100) / 100,
      });
    }

    res.status(200).json({
      success: true,
      data: activities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'activité",
      error: error.message,
    });
  }
};
