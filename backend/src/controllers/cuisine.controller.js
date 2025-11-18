const db = require("../models");
const Ingredient = db.ingredients;
const MouvementStock = db.mouvementsStock;
const DemandeStock = db.demandesStock;
const Recipe = db.recipe;
const RecipeIngredient = db.recipeIngredient;
const SupplyPlan = db.SupplyPlan;
const SupplyPlanItem = db.SupplyPlanItem;
const Restriction = db.restriction;
const Reservation = db.reservations;
const Module = db.module;
const { Op } = db.Sequelize;
const sequelize = db.sequelize;
const { getIo } = require("../config/socket");
const {
  notifierDemandeStock,
  notifierPlanApprovisionnement,
} = require("../service/notification.service");

//creer une restriction
exports.createRestriction = async (req, res) => {
  try {
    const newRestriction = await Restriction.create(req.body);
    res.status(201).json(newRestriction);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création de la restriction",
    });
  }
};

//get tout les restriction
exports.findAllRestrictions = async (req, res) => {
  try {
    const restrictions = await Restriction.findAll({
      include: [
        {
          model: Reservation,
          as: "reservation",
          attributes: [
            "id",
            "client_id",
            "chambre_id",
            "date_debut",
            "date_fin",
            "statut",
            "source",
          ],
          include: [
            {
              model: db.clients,
              as: "client",
              attributes: ["id", "nom", "prenom", "mail", "telephone"],
            },
          ],
        },
      ],
    });

    const result = restrictions.map((restriction) => ({
      id: restriction.id,
      reservationId: restriction.reservation.id,
      reservationNumber: restriction.reservation.chambre_id,
      guestName: restriction.reservation.client.nom,
      customType: restriction.customType,
      notes: restriction.notes,
    }));

    res.status(200).json(result);
  } catch (error) {
    console.log("erreur lors de ", error);
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des restrictions",
    });
  }
};

exports.deleteRestriction = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedRestriction = await Restriction.destroy({
      where: { id },
    });

    if (deletedRestriction === 0) {
      return res
        .status(404)
        .json({ message: `Restriction avec ID=${id} non trouvée` });
    }

    res.status(200).json({ message: "Restriction supprimée avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression de la restriction ID=${id}`,
    });
  }
};

exports.updateRestriction = async (req, res) => {
  const { id } = req.params;

  try {
    const [updated] = await Restriction.update(req.body, {
      where: { id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Restriction avec ID=${id} non trouvée` });
    }

    res.status(200).json({ message: "Restriction mise à jour avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de la restriction ID=${id}`,
    });
  }
};

// Créer un nouvel ingrédient
exports.createIngredient = async (req, res) => {
  try {
    const newIngredient = await Ingredient.create(req.body);
    res.status(201).json(newIngredient);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création de l'ingrédient",
    });
  }
};

// Get tous les ingrédients
exports.findAllIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.findAll();
    res.status(200).json(ingredients);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des ingrédients",
    });
  }
};

// Get les ingrédients en dessous du seuil minimum
exports.findLowStock = async (req, res) => {
  try {
    const ingredients = await Ingredient.findAll({
      where: {
        [Op.and]: [
          { seuil_min: { [Op.ne]: null } },
          db.sequelize.literal("stock_actuel < seuil_min"),
        ],
      },
    });
    res.status(200).json(ingredients);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des ingrédients en stock bas",
    });
  }
};

// Get un ingrédient par son ID
exports.findIngredientById = async (req, res) => {
  const { id } = req.params;

  try {
    const ingredient = await Ingredient.findByPk(id);

    if (!ingredient) {
      return res
        .status(404)
        .json({ message: `Ingrédient avec ID=${id} non trouvé` });
    }

    res.status(200).json(ingredient);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la récupération de l'ingrédient avec ID=${id}`,
    });
  }
};

// Update un ingrédient
exports.updateIngredient = async (req, res) => {
  const { id } = req.params;
  console.log(req.body);

  try {
    const processedData = { ...req.body };

    if (processedData.date_peremption === "") {
      processedData.date_peremption = null;
    }

    const [updated] = await Ingredient.update(processedData, {
      where: { id },
    });

    if (updated === 0) {
      return res
        .status(404)
        .json({ message: `Ingrédient avec ID=${id} non trouvé` });
    }

    res.status(200).json({ message: "Ingrédient mis à jour avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de l'ingrédient avec ID=${id}`,
    });
  }
};

// Delete un ingrédient
exports.deleteIngredient = async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Ingredient.destroy({
      where: { id },
    });

    if (deleted === 0) {
      return res
        .status(404)
        .json({ message: `Ingrédient avec ID=${id} non trouvé` });
    }

    res.status(200).json({ message: "Ingrédient supprimé avec succès" });
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la suppression de l'ingrédient avec ID=${id}`,
    });
  }
};

// -------------- Stock Movements --------------

// Enregistrer un mouvement de stock (entrée ou sortie)
exports.recordStockMovement = async (req, res) => {
  const {
    ingredient_id,
    type,
    quantite,
    prix_unitaire,
    fournisseur,
    motif,
    date_peremption,
  } = req.body;

  try {
    // Check if ingredient exists
    const ingredient = await Ingredient.findByPk(ingredient_id);

    if (!ingredient) {
      return res
        .status(404)
        .json({ message: `Ingrédient avec ID=${ingredient_id} non trouvé` });
    }

    // Create transaction
    const result = await db.sequelize.transaction(async (t) => {
      // Create stock movement
      const movement = await MouvementStock.create(
        { ingredient_id, type, quantite, prix_unitaire, motif, fournisseur },
        { transaction: t }
      );

      // Update stock level
      let newStock = parseFloat(ingredient.stock_actuel);
      if (type === "entree") {
        newStock += parseFloat(quantite);
      } else if (type === "sortie") {
        newStock -= parseFloat(quantite);
        if (newStock < 0) {
          throw new Error("Stock insuffisant pour cette opération");
        }
      }

      await Ingredient.update(
        {
          stock_actuel: newStock,
          fournisseur: fournisseur,
          date_peremption: date_peremption,
        },
        { where: { id: ingredient_id }, transaction: t }
      );

      return movement;
    });

    const module = await Module.findOne({ where: { name: "Cuisine" } });
    if (!module) {
      return res
        .status(500)
        .json({ error: "Module cuisinee not found in the database" });
    }
    let description = `Type:${type}\n\n Description :${motif}`;
    const transaction = await db.transaction.create({
      type,
      montant: parseFloat(quantite) * parseFloat(prix_unitaire),
      description: description || "Aucun",
      module: module,
    });

    res.status(201).json({
      message: "Mouvement de stock enregistré avec succès",
      data: result,
    });
  } catch (error) {
    console.log("test", error.message);
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de l'enregistrement du mouvement de stock",
    });
  }
};

exports.getAllMouvementsStock = async (req, res) => {
  try {
    const mouvements = await MouvementStock.findAll({
      include: [
        {
          model: Ingredient,
          as: "ingredient",
          attributes: ["nom"],
        },
      ],
      order: [["date_mouvement", "DESC"]],
    });

    const result = mouvements.map((mouvement) => ({
      id: mouvement.id,
      ingredient_id: mouvement.ingredient_id,
      ingredient_nom: mouvement.ingredient?.nom || "",
      type: mouvement.type,
      quantite: parseFloat(mouvement.quantite),
      prix_unitaire: mouvement.prix_unitaire
        ? parseFloat(mouvement.prix_unitaire)
        : undefined,
      motif: mouvement.motif || "",
      date_mouvement: mouvement.date_mouvement.toISOString(),
    }));

    res.json(result);
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des mouvements de stock :",
      error
    );
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.getStatistiquesCuisine = async (req, res) => {
  try {
    // Récupérer tous les ingrédients
    const ingredients = await Ingredient.findAll({
      attributes: ["stock_actuel", "stock_minimum", "stock_maximum", "statut"],
    });

    if (!ingredients || ingredients.length === 0) {
      return res.status(200).json({
        stock: {
          nombre: 0,
          pourcentage: 0,
          format: "0%",
        },
      });
    }

    // Calculer les statistiques de stock
    let stockTotal = 0;
    let stockMaximumTotal = 0;
    let ingredientsDisponibles = 0;
    let ingredientsEnRupture = 0;
    let ingredientsFaibleStock = 0;

    ingredients.forEach((ingredient) => {
      const stockActuel = parseFloat(ingredient.stock_actuel) || 0;
      const stockMinimum = parseFloat(ingredient.stock_minimum) || 0;
      const stockMaximum = parseFloat(ingredient.stock_maximum) || 0;

      stockTotal += stockActuel;
      stockMaximumTotal += stockMaximum;

      // Compter les statuts
      if (ingredient.statut === "disponible" && stockActuel > 0) {
        ingredientsDisponibles++;
      }

      if (stockActuel === 0) {
        ingredientsEnRupture++;
      } else if (stockActuel <= stockMinimum) {
        ingredientsFaibleStock++;
      }
    });

    // Calculer le pourcentage de stock global
    const pourcentageStock =
      stockMaximumTotal > 0
        ? Math.round((stockTotal / stockMaximumTotal) * 100)
        : 0;

    // Statistiques détaillées
    const statistiques = {
      stock: {
        nombre: Math.round(stockTotal),
        pourcentage: pourcentageStock,
        format: `${pourcentageStock}%`,
      },
      details: {
        totalIngredients: ingredients.length,
        ingredientsDisponibles,
        ingredientsEnRupture,
        ingredientsFaibleStock,
        stockTotal: Math.round(stockTotal),
        stockMaximumTotal: Math.round(stockMaximumTotal),
      },
    };

    res.status(200).json(statistiques);
  } catch (error) {
    console.error("Erreur lors du calcul des statistiques cuisine:", error);
    res.status(500).json({
      error: "Erreur serveur lors du calcul des statistiques cuisine",
      details: error.message,
    });
  }
};

// Get stock movements for an ingredient
exports.getStockMovements = async (req, res) => {
  const { ingredientId } = req.params;

  try {
    const movements = await MouvementStock.findAll({
      where: { ingredient_id: ingredientId },
      order: [["date_mouvement", "DESC"]],
    });

    res.status(200).json(movements);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la récupération des mouvements de stock pour l'ingrédient ID=${ingredientId}`,
    });
  }
};

// -------------- Stock Requests --------------

// Create a stock request
exports.createStockRequest = async (req, res) => {
  try {
    const {
      produit_id,
      produit_nom,
      quantite_demandee,
      quantite_actuelle,
      quantite_minimum,
      priorite = "normale",
      date_besoin,
      demandeur,
      commentaire,
      fournisseur_suggere,
      prix_estime,
    } = req.body;

    // Vérifications de base
    if (
      !produit_id ||
      !produit_nom ||
      !quantite_demandee ||
      !quantite_actuelle ||
      !quantite_minimum ||
      !date_besoin ||
      !demandeur
    ) {
      return res.status(400).json({
        success: false,
        message: "Tous les champs obligatoires doivent être renseignés",
      });
    }

    // Vérifier que l'ingrédient existe
    const ingredient = await Ingredient.findByPk(produit_id);
    if (!ingredient) {
      return res.status(404).json({
        success: false,
        message: "Ingrédient non trouvé",
      });
    }

    // Créer la demande de stock
    const demandeStock = await DemandeStock.create({
      produit_id,
      produit_nom,
      quantite_demandee: parseFloat(quantite_demandee),
      quantite_actuelle: parseFloat(quantite_actuelle),
      quantite_minimum: parseFloat(quantite_minimum),
      priorite,
      statut: "en_attente", // Statut par défaut
      date_demande: new Date().toISOString().split("T")[0], // Date du jour
      date_besoin,
      demandeur,
      commentaire: commentaire || null,
      fournisseur_suggere: fournisseur_suggere || null,
      prix_estime: prix_estime ? parseFloat(prix_estime) : null,
    });

    // Créer la notification pour la nouvelle demande de stock
    const nouvelleNotification = await notifierDemandeStock(demandeStock);

    // Émettre la notification via socket.io
    const io = getIo();
    io.emit("notification", nouvelleNotification);

    res.status(201).json({
      success: true,
      message: "Demande de stock créée avec succès",
      data: demandeStock,
    });
  } catch (error) {
    console.error("Erreur lors de la création de la demande de stock:", error);

    // Gestion des erreurs de validation Sequelize
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation",
        errors: error.errors.map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Get all stock requests
exports.getAllStockRequests = async (req, res) => {
  try {
    const { page = 1, limit = 10, statut, priorite } = req.query;
    const offset = (page - 1) * limit;

    // Construire les conditions de filtrage
    const where = {};
    if (statut) where.statut = statut;
    if (priorite) where.priorite = priorite;

    const demandes = await DemandeStock.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [
        ["date_demande", "DESC"],
        ["priorite", "DESC"],
      ],
    });

    res.status(200).json({
      success: true,
      data: demandes.rows,
      pagination: {
        total: demandes.count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(demandes.count / limit),
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des demandes:", error);
    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Get stock requests for a specific user
exports.getUserStockRequests = async (req, res) => {
  try {
    const requests = await DemandeStock.findAll({
      where: { utilisateur_id: req.userId },
      include: {
        model: Ingredient,
        attributes: ["nom", "unite"],
      },
      order: [["date_demande", "DESC"]],
    });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des demandes de stock",
    });
  }
};

// Approuver une demande de stock
exports.approveRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que la demande existe
    const demandeStock = await DemandeStock.findByPk(id);
    if (!demandeStock) {
      return res.status(404).json({
        success: false,
        message: "Demande de stock non trouvée",
      });
    }

    // Vérifier que la demande est en attente
    if (demandeStock.statut !== "en_attente") {
      return res.status(400).json({
        success: false,
        message: `Impossible d'approuver une demande avec le statut: ${demandeStock.statut}`,
      });
    }

    // Mettre à jour le statut vers "approuve"
    const updatedDemande = await demandeStock.update({
      statut: "approuve",
    });

    res.status(200).json({
      success: true,
      message: "Demande de stock approuvée avec succès",
      data: updatedDemande,
    });
  } catch (error) {
    console.error("Erreur lors de l'approbation de la demande:", error);
    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Rejeter/Annuler une demande de stock
exports.rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que la demande existe
    const demandeStock = await DemandeStock.findByPk(id);
    if (!demandeStock) {
      return res.status(404).json({
        success: false,
        message: "Demande de stock non trouvée",
      });
    }

    // Vérifier que la demande peut être annulée
    if (!["en_attente", "approuve"].includes(demandeStock.statut)) {
      return res.status(400).json({
        success: false,
        message: `Impossible d'annuler une demande avec le statut: ${demandeStock.statut}`,
      });
    }

    // Mettre à jour le statut vers "annule"
    const updatedDemande = await demandeStock.update({
      statut: "annule",
      // date_annulation: new Date().toISOString().split('T')[0],
      // motif_rejet: motif_rejet || null,
      // rejete_par: rejete_par || null
    });

    res.status(200).json({
      success: true,
      message: "Demande de stock annulée avec succès",
      data: updatedDemande,
    });
  } catch (error) {
    console.error("Erreur lors de l'annulation de la demande:", error);
    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Passer une demande en commande
exports.orderRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que la demande existe
    const demandeStock = await DemandeStock.findByPk(id);
    if (!demandeStock) {
      return res.status(404).json({
        success: false,
        message: "Demande de stock non trouvée",
      });
    }

    // Vérifier que la demande est approuvée
    if (demandeStock.statut !== "approuve") {
      return res.status(400).json({
        success: false,
        message: `Impossible de commander une demande avec le statut: ${demandeStock.statut}`,
      });
    }

    // Mettre à jour le statut vers "commande"
    const updatedDemande = await demandeStock.update({
      statut: "commande",
    });

    res.status(200).json({
      success: true,
      message: "Demande de stock mise en commande avec succès",
      data: updatedDemande,
    });
  } catch (error) {
    console.error("Erreur lors de la mise en commande:", error);
    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Update stock request status (approve/reject)
exports.updateStockRequestStatus = async (req, res) => {
  const { id } = req.params;
  const { statut, commentaire } = req.body;

  try {
    const request = await DemandeStock.findByPk(id, {
      include: {
        model: Ingredient,
      },
    });

    if (!request) {
      return res
        .status(404)
        .json({ message: `Demande de stock avec ID=${id} non trouvée` });
    }

    // If approving, check stock and create movement
    if (statut === "approuvée") {
      const result = await db.sequelize.transaction(async (t) => {
        // Update request status
        await DemandeStock.update(
          { statut, commentaire: commentaire || request.commentaire },
          { where: { id }, transaction: t }
        );

        // Create stock movement
        await MouvementStock.create(
          {
            ingredient_id: request.ingredient_id,
            type: "sortie",
            quantite: request.quantite,
            description: `Demande #${id} approuvée`,
          },
          { transaction: t }
        );

        // Update stock level
        let newStock =
          parseFloat(request.ingredient.stock_actuel) -
          parseFloat(request.quantite);
        if (newStock < 0) {
          throw new Error("Stock insuffisant pour cette opération");
        }

        await Ingredient.update(
          { stock_actuel: newStock },
          { where: { id: request.ingredient_id }, transaction: t }
        );
      });

      res
        .status(200)
        .json({ message: "Demande de stock approuvée avec succès" });
    } else {
      // Just update status
      await DemandeStock.update(
        { statut, commentaire: commentaire || request.commentaire },
        { where: { id } }
      );

      res
        .status(200)
        .json({ message: "Demande de stock mise à jour avec succès" });
    }
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        `Une erreur est survenue lors de la mise à jour de la demande de stock ID=${id}`,
    });
  }
};

// Créer une nouvelle recette avec ses ingrédients
exports.createRecipe = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    // Validation des données requises
    const {
      nom,
      description,
      categorie,
      portions,
      temps_preparation,
      temps_cuisson,
      cout_total,
      prix_vente,
      marge,
      ingredients,
      instructions,
      statut = "actif",
    } = req.body;

    // Validation des champs obligatoires
    if (
      !nom ||
      !description ||
      !categorie ||
      !portions ||
      temps_preparation === undefined ||
      temps_cuisson === undefined ||
      !cout_total ||
      !prix_vente ||
      marge === undefined ||
      !ingredients ||
      !instructions
    ) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Tous les champs obligatoires doivent être renseignés",
      });
    }

    // Validation du format des ingredients
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Au moins un ingrédient est requis",
      });
    }

    // Validation du format des instructions
    if (!Array.isArray(instructions) || instructions.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Au moins une instruction est requise",
      });
    }

    // Vérifier que tous les ingrédients existent
    const ingredientIds = ingredients.map((ing) => ing.produit_id);
    const existingIngredients = await Ingredient.findAll({
      where: {
        id: ingredientIds,
      },
      attributes: ["id", "nom", "unite"],
      transaction,
    });

    if (existingIngredients.length !== ingredientIds.length) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message:
          "Un ou plusieurs ingrédients n'existent pas dans la base de données",
      });
    }

    // Créer la recette
    const newRecipe = await Recipe.create(
      {
        nom,
        description,
        categorie,
        portions: parseInt(portions),
        temps_preparation: parseInt(temps_preparation),
        temps_cuisson: parseInt(temps_cuisson),
        cout_total: parseFloat(cout_total),
        prix_vente: parseFloat(prix_vente),
        marge: parseFloat(marge),
        instructions,
        statut,
        date_creation: new Date(),
      },
      { transaction }
    );

    // Ajouter les ingrédients à la recette
    const recipeIngredients = [];
    for (const ingredient of ingredients) {
      // Validation des données de l'ingrédient
      if (
        !ingredient.produit_id ||
        !ingredient.quantite ||
        !ingredient.unite ||
        ingredient.cout === undefined
      ) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message:
            "Données d'ingrédient incomplètes (produit_id, quantite, unite, cout requis)",
        });
      }

      const recipeIngredient = await RecipeIngredient.create(
        {
          recipe_id: newRecipe.id,
          ingredient_id: ingredient.produit_id,
          quantite: parseFloat(ingredient.quantite),
          unite: ingredient.unite,
          cout: parseFloat(ingredient.cout),
        },
        { transaction }
      );

      recipeIngredients.push(recipeIngredient);
    }

    await transaction.commit();

    // Récupérer la recette créée avec ses ingrédients pour la réponse
    const createdRecipe = await Recipe.findByPk(newRecipe.id, {
      include: [
        {
          model: RecipeIngredient,
          as: "recipeIngredients",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
              attributes: ["id", "nom", "unite"],
            },
          ],
        },
      ],
    });

    // Formater la réponse selon l'interface Recipe
    const formattedRecipe = {
      id: createdRecipe.id,
      nom: createdRecipe.nom,
      description: createdRecipe.description,
      categorie: createdRecipe.categorie,
      portions: createdRecipe.portions,
      temps_preparation: createdRecipe.temps_preparation,
      temps_cuisson: createdRecipe.temps_cuisson,
      cout_total: parseFloat(createdRecipe.cout_total),
      prix_vente: parseFloat(createdRecipe.prix_vente),
      marge: parseFloat(createdRecipe.marge),
      ingredients: createdRecipe.recipeIngredients.map((ri) => ({
        produit_id: ri.ingredient_id,
        produit_nom: ri.ingredient.nom,
        quantite: parseFloat(ri.quantite),
        unite: ri.unite,
        cout: parseFloat(ri.cout),
      })),
      instructions: createdRecipe.instructions,
      statut: createdRecipe.statut,
      date_creation: createdRecipe.date_creation.toISOString(),
    };

    res.status(201).json({
      success: true,
      message: "Recette créée avec succès",
      data: formattedRecipe,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la création de la recette:", error);

    // Gestion des erreurs de validation Sequelize
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation",
        errors: error.errors.map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    // Gestion des erreurs de contrainte unique
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Une recette avec ce nom existe déjà",
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// Récupérer toutes les recettes
exports.getAllRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.findAll({
      include: [
        {
          model: RecipeIngredient,
          as: "recipeIngredients",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
              attributes: ["id", "nom", "unite"],
            },
          ],
        },
      ],
      order: [["date_creation", "DESC"]],
    });

    const formattedRecipes = recipes.map((recipe) => ({
      id: recipe.id,
      nom: recipe.nom,
      description: recipe.description,
      categorie: recipe.categorie,
      portions: recipe.portions,
      temps_preparation: recipe.temps_preparation,
      temps_cuisson: recipe.temps_cuisson,
      cout_total: parseFloat(recipe.cout_total),
      prix_vente: parseFloat(recipe.prix_vente),
      marge: parseFloat(recipe.marge),
      ingredients: recipe.recipeIngredients.map((ri) => ({
        produit_id: ri.ingredient_id,
        produit_nom: ri.ingredient.nom,
        quantite: parseFloat(ri.quantite),
        unite: ri.unite,
        cout: parseFloat(ri.cout),
      })),
      instructions: recipe.instructions,
      statut: recipe.statut,
      date_creation: recipe.date_creation.toISOString(),
    }));

    res.status(200).json({
      success: true,
      data: formattedRecipes,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des recettes:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des recettes",
    });
  }
};

// Modifier une recette existante
exports.updateRecipe = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const {
      nom,
      description,
      categorie,
      portions,
      temps_preparation,
      temps_cuisson,
      cout_total,
      prix_vente,
      marge,
      ingredients,
      instructions,
      statut,
    } = req.body;

    // Vérifier que la recette existe
    const existingRecipe = await Recipe.findByPk(id, { transaction });
    if (!existingRecipe) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Recette non trouvée",
      });
    }

    // Validation des champs obligatoires (si fournis)
    if (nom !== undefined && !nom.trim()) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Le nom de la recette ne peut pas être vide",
      });
    }

    if (ingredients !== undefined) {
      // Validation du format des ingredients
      if (!Array.isArray(ingredients) || ingredients.length === 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: "Au moins un ingrédient est requis",
        });
      }

      // Vérifier que tous les ingrédients existent
      const ingredientIds = ingredients.map((ing) => ing.produit_id);
      const existingIngredients = await Ingredient.findAll({
        where: {
          id: ingredientIds,
        },
        attributes: ["id", "nom", "unite"],
        transaction,
      });

      if (existingIngredients.length !== ingredientIds.length) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message:
            "Un ou plusieurs ingrédients n'existent pas dans la base de données",
        });
      }

      // Validation des données des ingrédients
      for (const ingredient of ingredients) {
        if (
          !ingredient.produit_id ||
          !ingredient.quantite ||
          !ingredient.unite ||
          ingredient.cout === undefined
        ) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message:
              "Données d'ingrédient incomplètes (produit_id, quantite, unite, cout requis)",
          });
        }
      }
    }

    if (
      instructions !== undefined &&
      (!Array.isArray(instructions) || instructions.length === 0)
    ) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Au moins une instruction est requise",
      });
    }

    // Préparer les données de mise à jour
    const updateData = {};
    if (nom !== undefined) updateData.nom = nom;
    if (description !== undefined) updateData.description = description;
    if (categorie !== undefined) updateData.categorie = categorie;
    if (portions !== undefined) updateData.portions = parseInt(portions);
    if (temps_preparation !== undefined)
      updateData.temps_preparation = parseInt(temps_preparation);
    if (temps_cuisson !== undefined)
      updateData.temps_cuisson = parseInt(temps_cuisson);
    if (cout_total !== undefined)
      updateData.cout_total = parseFloat(cout_total);
    if (prix_vente !== undefined)
      updateData.prix_vente = parseFloat(prix_vente);
    if (marge !== undefined) updateData.marge = parseFloat(marge);
    if (instructions !== undefined) updateData.instructions = instructions;
    if (statut !== undefined) updateData.statut = statut;

    // Mettre à jour la recette
    await existingRecipe.update(updateData, { transaction });

    // Mettre à jour les ingrédients si fournis
    if (ingredients !== undefined) {
      // Supprimer tous les anciens ingrédients de la recette
      await RecipeIngredient.destroy({
        where: { recipe_id: id },
        transaction,
      });

      // Ajouter les nouveaux ingrédients
      for (const ingredient of ingredients) {
        await RecipeIngredient.create(
          {
            recipe_id: id,
            ingredient_id: ingredient.produit_id,
            quantite: parseFloat(ingredient.quantite),
            unite: ingredient.unite,
            cout: parseFloat(ingredient.cout),
          },
          { transaction }
        );
      }
    }

    await transaction.commit();

    // Récupérer la recette mise à jour avec ses ingrédients
    const updatedRecipe = await Recipe.findByPk(id, {
      include: [
        {
          model: RecipeIngredient,
          as: "recipeIngredients",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
              attributes: ["id", "nom", "unite"],
            },
          ],
        },
      ],
    });

    // Formater la réponse
    const formattedRecipe = {
      id: updatedRecipe.id,
      nom: updatedRecipe.nom,
      description: updatedRecipe.description,
      categorie: updatedRecipe.categorie,
      portions: updatedRecipe.portions,
      temps_preparation: updatedRecipe.temps_preparation,
      temps_cuisson: updatedRecipe.temps_cuisson,
      cout_total: parseFloat(updatedRecipe.cout_total),
      prix_vente: parseFloat(updatedRecipe.prix_vente),
      marge: parseFloat(updatedRecipe.marge),
      ingredients: updatedRecipe.recipeIngredients.map((ri) => ({
        produit_id: ri.ingredient_id,
        produit_nom: ri.ingredient.nom,
        quantite: parseFloat(ri.quantite),
        unite: ri.unite,
        cout: parseFloat(ri.cout),
      })),
      instructions: updatedRecipe.instructions,
      statut: updatedRecipe.statut,
      date_creation: updatedRecipe.date_creation.toISOString(),
    };

    res.status(200).json({
      success: true,
      message: "Recette mise à jour avec succès",
      data: formattedRecipe,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la mise à jour de la recette:", error);

    // Gestion des erreurs de validation Sequelize
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation",
        errors: error.errors.map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    // Gestion des erreurs de contrainte unique
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Une recette avec ce nom existe déjà",
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// Supprimer une recette
exports.deleteRecipe = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;

    // Vérifier que la recette existe
    const existingRecipe = await Recipe.findByPk(
      id,
      {
        include: [
          {
            model: RecipeIngredient,
            as: "recipeIngredients",
            include: [
              {
                model: Ingredient,
                as: "ingredient",
                attributes: ["id", "nom"],
              },
            ],
          },
        ],
      },
      { transaction }
    );

    if (!existingRecipe) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Recette non trouvée",
      });
    }

    // Sauvegarder les informations de la recette pour la réponse
    const deletedRecipeInfo = {
      id: existingRecipe.id,
      nom: existingRecipe.nom,
      categorie: existingRecipe.categorie,
      ingredients_count: existingRecipe.recipeIngredients.length,
      date_creation: existingRecipe.date_creation.toISOString(),
    };

    // Supprimer d'abord les associations avec les ingrédients
    await RecipeIngredient.destroy({
      where: { recipe_id: id },
      transaction,
    });

    // Supprimer la recette
    await existingRecipe.destroy({ transaction });

    await transaction.commit();

    res.status(200).json({
      success: true,
      message: "Recette supprimée avec succès",
      data: {
        deleted_recipe: deletedRecipeInfo,
      },
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la suppression de la recette:", error);

    // Gestion des erreurs de contrainte de clé étrangère
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(409).json({
        success: false,
        message:
          "Impossible de supprimer la recette car elle est référencée par d'autres données",
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// Créer un nouveau plan d'approvisionnement
exports.createSupplyPlan = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    // Validation des données d'entrée
    const { periode, type, produits, statut } = req.body;

    // Vérifications de base
    if (!periode || !type || !produits || !Array.isArray(produits)) {
      return res.status(400).json({
        success: false,
        message:
          "Données manquantes ou invalides. Période, type et produits sont requis.",
      });
    }

    if (!["hebdomadaire", "mensuel"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type invalide. Doit être "hebdomadaire" ou "mensuel".',
      });
    }

    if (statut && !["brouillon", "valide", "execute"].includes(statut)) {
      return res.status(400).json({
        success: false,
        message:
          'Statut invalide. Doit être "brouillon", "valide" ou "execute".',
      });
    }

    if (produits.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Le plan doit contenir au moins un produit.",
      });
    }

    // Validation des produits
    for (let i = 0; i < produits.length; i++) {
      const produit = produits[i];

      if (
        !produit.produit_id ||
        !produit.produit_nom ||
        !produit.quantite_prevue ||
        !produit.frequence ||
        !produit.fournisseur ||
        produit.prix_estime === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: `Produit ${
            i + 1
          }: Tous les champs sont requis (produit_id, produit_nom, quantite_prevue, frequence, fournisseur, prix_estime).`,
        });
      }

      if (produit.quantite_prevue <= 0 || produit.prix_estime < 0) {
        return res.status(400).json({
          success: false,
          message: `Produit ${
            i + 1
          }: La quantité doit être positive et le prix ne peut pas être négatif.`,
        });
      }

      // Vérifier que l'ingrédient existe
      const ingredient = await Ingredient.findByPk(produit.produit_id);
      if (!ingredient) {
        return res.status(400).json({
          success: false,
          message: `Produit ${i + 1}: L'ingrédient avec l'ID ${
            produit.produit_id
          } n'existe pas.`,
        });
      }
    }

    // Créer le plan principal
    const newSupplyPlan = await SupplyPlan.create(
      {
        periode,
        type,
        statut: statut || "brouillon",
        date_creation: new Date(),
        date_validation: statut === "valide" ? new Date() : null,
      },
      { transaction }
    );

    // Créer les éléments du plan
    const planItems = produits.map((produit) => ({
      supply_plan_id: newSupplyPlan.id,
      produit_id: produit.produit_id,
      produit_nom: produit.produit_nom,
      quantite_prevue: produit.quantite_prevue,
      frequence: produit.frequence,
      fournisseur: produit.fournisseur,
      prix_estime: produit.prix_estime,
    }));

    await SupplyPlanItem.bulkCreate(planItems, { transaction });

    await transaction.commit();

    // Récupérer le plan complet avec ses éléments
    const supplyPlanWithItems = await SupplyPlan.findByPk(newSupplyPlan.id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
            },
          ],
        },
      ],
    });

    // Créer la notification pour le nouveau plan d'approvisionnement
    const nouvelleNotification = await notifierPlanApprovisionnement(
      newSupplyPlan
    );

    // Émettre la notification via socket.io
    const io = getIo();
    io.emit("notification", nouvelleNotification);

    res.status(201).json({
      success: true,
      message: "Plan d'approvisionnement créé avec succès",
      data: supplyPlanWithItems,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la création du plan d'approvisionnement:",
      error
    );

    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation",
        errors: error.errors.map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Référence invalide vers un produit inexistant",
      });
    }

    res.status(500).json({
      success: false,
      message:
        "Erreur interne du serveur lors de la création du plan d'approvisionnement",
    });
  }
};

// Récupérer tous les plans d'approvisionnement
exports.getAllSupplyPlans = async (req, res) => {
  try {
    const supplyPlans = await SupplyPlan.findAll({
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
            },
          ],
        },
      ],
      order: [["date_creation", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: supplyPlans,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des plans:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des plans d'approvisionnement",
    });
  }
};

// Modifier un plan d'approvisionnement
exports.updateSupplyPlan = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const { periode, type, produits, statut } = req.body;

    // Vérifier que le plan existe
    const existingPlan = await SupplyPlan.findByPk(id);
    if (!existingPlan) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    // Vérifier si le plan peut être modifié (par exemple, pas s'il est exécuté)
    if (existingPlan.statut === "execute") {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Impossible de modifier un plan déjà exécuté",
      });
    }

    // Validation des données (similaire à la création)
    if (type && !["hebdomadaire", "mensuel"].includes(type)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Type invalide. Doit être "hebdomadaire" ou "mensuel".',
      });
    }

    if (statut && !["brouillon", "valide", "execute"].includes(statut)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message:
          'Statut invalide. Doit être "brouillon", "valide" ou "execute".',
      });
    }

    // Validation des produits si fournis
    if (produits) {
      if (!Array.isArray(produits) || produits.length === 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: "Le plan doit contenir au moins un produit.",
        });
      }

      // Validation de chaque produit
      for (let i = 0; i < produits.length; i++) {
        const produit = produits[i];

        if (
          !produit.produit_id ||
          !produit.produit_nom ||
          !produit.quantite_prevue ||
          !produit.frequence ||
          !produit.fournisseur ||
          produit.prix_estime === undefined
        ) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Produit ${i + 1}: Tous les champs sont requis.`,
          });
        }

        if (produit.quantite_prevue <= 0 || produit.prix_estime < 0) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Produit ${
              i + 1
            }: La quantité doit être positive et le prix ne peut pas être négatif.`,
          });
        }

        // Vérifier que l'ingrédient existe
        const ingredient = await Ingredient.findByPk(produit.produit_id);
        if (!ingredient) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Produit ${i + 1}: L'ingrédient avec l'ID ${
              produit.produit_id
            } n'existe pas.`,
          });
        }
      }
    }

    // Mettre à jour les champs du plan principal
    const updateData = {};
    if (periode !== undefined) updateData.periode = periode;
    if (type !== undefined) updateData.type = type;
    if (statut !== undefined) {
      updateData.statut = statut;
      // Si on passe le statut à "valide", mettre la date de validation
      if (statut === "valide" && existingPlan.statut !== "valide") {
        updateData.date_validation = new Date();
      }
      // Si on remet en brouillon, supprimer la date de validation
      if (statut === "brouillon") {
        updateData.date_validation = null;
      }
    }

    await SupplyPlan.update(updateData, {
      where: { id },
      transaction,
    });

    // Si des produits sont fournis, remplacer tous les produits existants
    if (produits) {
      // Supprimer tous les anciens produits
      await SupplyPlanItem.destroy({
        where: { supply_plan_id: id },
        transaction,
      });

      // Créer les nouveaux produits
      const planItems = produits.map((produit) => ({
        supply_plan_id: parseInt(id),
        produit_id: produit.produit_id,
        produit_nom: produit.produit_nom,
        quantite_prevue: produit.quantite_prevue,
        frequence: produit.frequence,
        fournisseur: produit.fournisseur,
        prix_estime: produit.prix_estime,
      }));

      await SupplyPlanItem.bulkCreate(planItems, { transaction });
    }

    await transaction.commit();

    // Récupérer le plan mis à jour
    const updatedPlan = await SupplyPlan.findByPk(id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
            },
          ],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: "Plan d'approvisionnement mis à jour avec succès",
      data: updatedPlan,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la mise à jour du plan:", error);

    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation",
        errors: error.errors.map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur lors de la mise à jour du plan",
    });
  }
};

// Supprimer un plan d'approvisionnement
exports.deleteSupplyPlan = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;

    // Vérifier que le plan existe
    const existingPlan = await SupplyPlan.findByPk(id);
    if (!existingPlan) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    // Vérifier si le plan peut être supprimé (par exemple, pas s'il est exécuté)
    if (existingPlan.statut === "execute") {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Impossible de supprimer un plan déjà exécuté",
      });
    }

    // Supprimer les éléments du plan (cascade devrait le faire automatiquement,
    // mais on le fait explicitement pour plus de sécurité)
    await SupplyPlanItem.destroy({
      where: { supply_plan_id: id },
      transaction,
    });

    // Supprimer le plan principal
    await SupplyPlan.destroy({
      where: { id },
      transaction,
    });

    await transaction.commit();

    res.status(200).json({
      success: true,
      message: "Plan d'approvisionnement supprimé avec succès",
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la suppression du plan:", error);

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur lors de la suppression du plan",
    });
  }
};

// Valider un plan d'approvisionnement
exports.validateSupplyPlan = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const { commentaire_validation } = req.body;

    // Vérifier que le plan existe
    const existingPlan = await SupplyPlan.findByPk(id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
            },
          ],
        },
      ],
    });

    if (!existingPlan) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    // Vérifier que le plan peut être validé
    if (existingPlan.statut === "valide") {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Ce plan est déjà validé",
      });
    }

    if (existingPlan.statut === "execute") {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Ce plan est déjà exécuté",
      });
    }

    // Vérifier que le plan contient des produits
    if (!existingPlan.produits || existingPlan.produits.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Impossible de valider un plan sans produits",
      });
    }

    // Effectuer des vérifications de validation métier
    const validationErrors = [];

    // Vérifier la disponibilité des ingrédients
    for (const produit of existingPlan.produits) {
      if (!produit.ingredient) {
        validationErrors.push(
          `Produit ${produit.produit_nom}: Ingrédient non trouvé`
        );
        continue;
      }

      // Vérifier que les quantités sont cohérentes
      if (produit.quantite_prevue <= 0) {
        validationErrors.push(
          `Produit ${produit.produit_nom}: Quantité invalide`
        );
      }

      // Vérifier que le prix est cohérent
      if (produit.prix_estime <= 0) {
        validationErrors.push(
          `Produit ${produit.produit_nom}: Prix estimé invalide`
        );
      }

      // Optionnel: Vérifier la cohérence avec les stocks actuels
      // const ingredient = produit.ingredient;
      // if (ingredient.stock_actuel < ingredient.stock_minimum) {
      //   // Avertissement si le stock est déjà bas
      //   validationErrors.push(`Produit ${produit.produit_nom}: Stock actuel critique (${ingredient.stock_actuel} ${ingredient.unite})`);
      // }
    }

    // Vérifier la cohérence des dates
    const currentDate = new Date();
    if (existingPlan.date_creation > currentDate) {
      validationErrors.push("Date de création incohérente");
    }

    // Si des erreurs de validation sont trouvées, les retourner
    if (validationErrors.length > 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Erreurs de validation trouvées",
        errors: validationErrors,
      });
    }

    // Calculer le coût total estimé
    const coutTotalEstime = existingPlan.produits.reduce((total, produit) => {
      return total + produit.quantite_prevue * produit.prix_estime;
    }, 0);

    // Mettre à jour le plan avec le statut validé
    await SupplyPlan.update(
      {
        statut: "valide",
        date_validation: new Date(),
        commentaire_validation: commentaire_validation || null,
        cout_total_estime: coutTotalEstime,
      },
      {
        where: { id },
        transaction,
      }
    );

    await transaction.commit();

    // Récupérer le plan validé
    const validatedPlan = await SupplyPlan.findByPk(id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
            },
          ],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: "Plan d'approvisionnement validé avec succès",
      data: {
        ...validatedPlan.toJSON(),
        cout_total_estime: coutTotalEstime,
        resume_validation: {
          nombre_produits: existingPlan.produits.length,
          cout_total_estime: coutTotalEstime.toFixed(2),
          date_validation: new Date().toISOString(),
          commentaire: commentaire_validation,
        },
      },
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de la validation du plan:", error);

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur lors de la validation du plan",
    });
  }
};

// Invalider un plan d'approvisionnement (remettre en brouillon)
exports.invalidateSupplyPlan = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const { raison_invalidation } = req.body;

    // Vérifier que le plan existe
    const existingPlan = await SupplyPlan.findByPk(id);
    if (!existingPlan) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    // Vérifier que le plan peut être invalidé
    if (existingPlan.statut === "brouillon") {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Ce plan est déjà en brouillon",
      });
    }

    if (existingPlan.statut === "execute") {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Impossible d'invalider un plan déjà exécuté",
      });
    }

    // Mettre à jour le plan
    await SupplyPlan.update(
      {
        statut: "brouillon",
        date_validation: null,
        raison_invalidation: raison_invalidation || null,
        date_invalidation: new Date(),
      },
      {
        where: { id },
        transaction,
      }
    );

    await transaction.commit();

    // Récupérer le plan mis à jour
    const updatedPlan = await SupplyPlan.findByPk(id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: Ingredient,
              as: "ingredient",
            },
          ],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: "Plan d'approvisionnement invalidé avec succès",
      data: updatedPlan,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur lors de l'invalidation du plan:", error);

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur lors de l'invalidation du plan",
    });
  }
};
exports.getDashboardData = async (req, res) => {
  try {
    const totalProduits = await Ingredient.count({
      where: {
        statut: "disponible",
      },
    });

    const alertesStock = await Ingredient.count({
      where: {
        stock_actuel: {
          [Op.lt]: sequelize.col("stock_minimum"),
        },
        statut: "disponible",
      },
    });

    const valeursStock = await Ingredient.findAll({
      attributes: [
        [
          sequelize.literal("SUM(stock_actuel * prix_unitaire)"),
          "valeur_totale",
        ],
      ],
      where: {
        statut: "disponible",
      },
    });

    const dateLimite = new Date();
    dateLimite.setDate(dateLimite.getDate() + 7);

    const produitsPerissables = await Ingredient.count({
      where: {
        date_peremption: {
          [Op.lte]: dateLimite,
          [Op.gte]: new Date(),
        },
        statut: "disponible",
      },
    });

    const alertesCritiques = await Ingredient.findAll({
      where: {
        stock_actuel: {
          [Op.lt]: sequelize.col("stock_minimum"),
        },
        statut: "disponible",
      },
      attributes: ["id", "nom", "stock_actuel", "stock_minimum", "unite"],
      order: [[sequelize.literal("(stock_actuel / stock_minimum)"), "ASC"]],
      limit: 10,
    });

    const topProduitsConsommes = await MouvementStock.findAll({
      attributes: [
        "ingredient_id",
        [sequelize.fn("SUM", sequelize.col("quantite")), "total_consomme"],
      ],
      include: [
        {
          model: Ingredient,
          as: "ingredient",
          attributes: ["nom", "unite", "categorie"],
          where: {
            statut: "disponible",
          },
        },
      ],
      where: {
        type: "sortie",
        date_mouvement: {
          [Op.gte]: sequelize.literal("DATE_SUB(NOW(), INTERVAL 7 DAY)"),
        },
      },
      group: ["ingredient_id", "ingredient.id"],
      having: sequelize.literal("total_consomme > 0"),
      order: [[sequelize.literal("total_consomme"), "DESC"]],
      limit: 8,
    });

    // 7. Statistiques de consommation globale
    const statsConsommation = await MouvementStock.findAll({
      attributes: [
        [sequelize.fn("COUNT", sequelize.col("id")), "nombre_mouvements"],
        [sequelize.fn("DATE", sequelize.col("date_mouvement")), "date"],
      ],
      where: {
        type: "sortie",
        date_mouvement: {
          [Op.gte]: sequelize.literal("DATE_SUB(NOW(), INTERVAL 7 DAY)"),
        },
      },
      group: [sequelize.fn("DATE", sequelize.col("date_mouvement"))],
      order: [[sequelize.fn("DATE", sequelize.col("date_mouvement")), "ASC"]],
    });

    // Formatage des données pour le frontend
    const overview = {
      stats: {
        totalProduits,
        alertesStock,
        valeurStock: valeursStock[0]?.dataValues?.valeur_totale || 0,
        produitsPerissables,
      },
      alertesCritiques: alertesCritiques.map((ingredient) => ({
        id: ingredient.id,
        nom: ingredient.nom,
        stockActuel: ingredient.stock_actuel,
        stockMinimum: ingredient.stock_minimum,
        unite: ingredient.unite,
        niveau:
          ingredient.stock_actuel / ingredient.stock_minimum < 0.2
            ? "critique"
            : ingredient.stock_actuel / ingredient.stock_minimum < 0.5
            ? "faible"
            : "attention",
      })),
      topProduitsConsommes: topProduitsConsommes.map((item) => ({
        id: item.ingredient_id,
        nom: item.ingredient.nom,
        quantiteConsommee: parseFloat(item.dataValues.total_consomme),
        unite: item.ingredient.unite,
        categorie: item.ingredient.categorie,
      })),
      activiteHebdo: statsConsommation.map((item) => ({
        date: item.dataValues.date,
        nombreMouvements: parseInt(item.dataValues.nombre_mouvements),
      })),
    };

    res.json({
      success: true,
      data: overview,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'overview:", error);
    res.status(500).json({
      success: false,
      message: "Erreur serveur lors de la récupération des données",
      error: error.message,
    });
  }
};
