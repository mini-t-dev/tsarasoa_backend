// controllers/supplyPlanController.js
const db = require("../models");
const SupplyPlan = db.bar_supply_plan;
const SupplyPlanItem = db.bar_supply_plan_item;
const DrinkProduct = db.BarStock;

const { getIo } = require("../config/socket");
const {
  notifierPlanApprovisionnementBar,
} = require("../service/notification.service");

exports.create = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { periode, type, produits } = req.body;
    console.log("test", req.body);

    // Valider que les produits existent
    if (!produits || !Array.isArray(produits) || produits.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Au moins un produit est requis",
      });
    }

    // Créer le plan principal
    const supplyPlan = await SupplyPlan.create(
      {
        periode,
        type,
        statut: "brouillon",
      },
      { transaction }
    );

    // Créer les éléments du plan
    const planItems = [];
    for (const item of produits) {
      // Vérifier que le produit existe et que l'ID est valide
      if (!item.produit_id) {
        // Vérifie simplement que l'ID existe et n'est pas vide
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `ID de produit manquant pour un des éléments du plan.`,
        });
      }

      const product = await DrinkProduct.findByPk(item.produit_id, {
        transaction,
      });
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: `Produit avec l'ID ${item.produit_id} non trouvé`,
        });
      }

      const planItem = await SupplyPlanItem.create(
        {
          supply_plan_id: supplyPlan.id,
          produit_id: item.produit_id,
          produit_nom: product.nom, // Utiliser le nom du produit de la DB
          quantite_prevue: item.quantite_prevue,
          frequence: item.frequence || "hebdomadaire",
          fournisseur: item.fournisseur,
          prix_estime: item.prix_estime,
        },
        { transaction }
      );

      planItems.push(planItem);
    }

    await transaction.commit();

    // Récupérer le plan créé avec tous ses éléments
    const createdPlan = await SupplyPlan.findByPk(supplyPlan.id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: DrinkProduct,
              as: "drink_product",
              attributes: ["id", "nom", "categorie", "unite", "stock_actuel"],
            },
          ],
        },
      ],
    });

    // Créer la notification pour le nouveau plan d'approvisionnement du bar
    const nouvelleNotification = await notifierPlanApprovisionnementBar(
      createdPlan
    );

    // Émettre la notification via socket.io
    const io = getIo();
    io.emit("notification", nouvelleNotification);

    res.status(201).json({
      success: true,
      message: "Plan d'approvisionnement créé avec succès",
      data: createdPlan,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Erreur lors de la création du plan d'approvisionnement",
      error: error.message,
    });
  }
};

// Récupérer tous les plans d'approvisionnement
exports.findAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, statut, periode } = req.query;

    const offset = (page - 1) * limit;

    // Construire les conditions de filtrage
    const where = {};
    if (type) where.type = type;
    if (statut) where.statut = statut;
    if (periode) where.periode = { [db.Sequelize.Op.like]: `%${periode}%` };

    const plans = await SupplyPlan.findAndCountAll({
      where,
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: DrinkProduct,
              as: "drink_product",
              attributes: [
                "id",
                "nom",
                "categorie",
                "unite",
                "stock_actuel",
                "stock_minimum",
              ],
            },
          ],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["date_creation", "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: plans.rows,
      totalItems: plans.count,
      totalPages: Math.ceil(plans.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des plans d'approvisionnement",
      error: error.message,
    });
  }
};

// Récupérer un plan d'approvisionnement par ID
exports.findOne = async (req, res) => {
  try {
    const { id } = req.params;

    const plan = await SupplyPlan.findByPk(id, {
      include: [
        {
          model: SupplyPlanItem,
          as: "produits",
          include: [
            {
              model: DrinkProduct,
              as: "drink_product",
              attributes: [
                "id",
                "nom",
                "categorie",
                "unite",
                "stock_actuel",
                "stock_minimum",
                "prix_unitaire",
              ],
            },
          ],
        },
      ],
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du plan d'approvisionnement",
      error: error.message,
    });
  }
};

// Mettre à jour un plan d'approvisionnement
exports.update = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const { periode, type, statut, produits } = req.body;

    const plan = await SupplyPlan.findByPk(id, { transaction });
    if (!plan) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    // Mettre à jour le plan principal
    await plan.update(
      {
        periode: periode || plan.periode,
        type: type || plan.type,
        statut: statut || plan.statut,
        date_validation:
          statut === "valide" ? new Date() : plan.date_validation,
      },
      { transaction }
    );

    // Si des produits sont fournis, mettre à jour les éléments
    if (produits && Array.isArray(produits)) {
      // Supprimer les anciens éléments
      await SupplyPlanItem.destroy({
        where: { supply_plan_id: id },
        transaction,
      });

      // Créer les nouveaux éléments
      for (const item of produits) {
        const product = await DrinkProduct.findByPk(item.produit_id, {
          transaction,
        });
        if (!product) {
          await transaction.rollback();
          return res.status(404).json({
            success: false,
            message: `Produit avec l'ID ${item.produit_id} non trouvé`,
          });
        }

        await SupplyPlanItem.create(
          {
            supply_plan_id: id,
            produit_id: item.produit_id,
            produit_nom: product.nom,
            quantite_prevue: item.quantite_prevue,
            frequence: item.frequence || "hebdomadaire",
            fournisseur: item.fournisseur,
            prix_estime: item.prix_estime,
          },
          { transaction }
        );
      }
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
              model: DrinkProduct,
              as: "drink_product",
              attributes: ["id", "nom", "categorie", "unite", "stock_actuel"],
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
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour du plan d'approvisionnement",
      error: error.message,
    });
  }
};

// Supprimer un plan d'approvisionnement
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRows = await SupplyPlan.destroy({
      where: { id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan d'approvisionnement supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du plan d'approvisionnement",
      error: error.message,
    });
  }
};

// Valider un plan d'approvisionnement
exports.validate = async (req, res) => {
  try {
    const { id } = req.params;

    const plan = await SupplyPlan.findByPk(id);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan d'approvisionnement non trouvé",
      });
    }

    await plan.update({
      statut: "valide",
      date_validation: new Date(),
    });

    res.status(200).json({
      success: true,
      message: "Plan d'approvisionnement validé avec succès",
      data: plan,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la validation du plan d'approvisionnement",
      error: error.message,
    });
  }
};
