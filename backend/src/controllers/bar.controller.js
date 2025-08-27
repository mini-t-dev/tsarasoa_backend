// controllers/drinkProductController.js
const db = require("../models");
const DrinkProduct = db.BarStock;
const StockMovement = db.BarStockMouvement;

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
