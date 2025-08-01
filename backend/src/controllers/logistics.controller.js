const db = require('../models');
const MouvementStock = db.mouvementsStock;
const MaterialMovement = db.materiauMouvemant;
const Ingredient = db.ingredients
const Materiau = db.materiaux;

const logisticsController = {
  // Récupérer la liste de tous les matériaux et ingrédients (pas les mouvements)
  getAllItems: async (req, res) => {
    try {
      const [ingredients, materiaux] = await Promise.all([
        Ingredient.findAll({
          attributes: ['id', 'nom', 'categorie', 'unite', 'stock_actuel', 'stock_minimum', 'stock_maximum', 'prix_unitaire', 'fournisseur', 'statut'],
          order: [['nom', 'ASC']]
        }),
        Materiau.findAll({
          attributes: ['id', 'name', 'category', 'unit', 'currentStock', 'minimumThreshold', 'unitPrice', 'supplier', 'status'],
          order: [['name', 'ASC']]
        })
      ]);

      const formattedIngredients = ingredients.map(ingredient => ({
        id: ingredient.id,
        nom: ingredient.nom,
        categorie: ingredient.categorie,
        unite: ingredient.unite,
        stock_actuel: parseFloat(ingredient.stock_actuel),
        stock_minimum: parseFloat(ingredient.stock_minimum),
        stock_maximum: parseFloat(ingredient.stock_maximum),
        prix_unitaire: parseFloat(ingredient.prix_unitaire),
        fournisseur: ingredient.fournisseur,
        statut: ingredient.statut
      }));

      const formattedMateriaux = materiaux.map(materiau => ({
        id: materiau.id,
        name: materiau.name,
        category: materiau.category,
        unit: materiau.unit,
        currentStock: materiau.currentStock,
        minimumThreshold: materiau.minimumThreshold,
        unitPrice: parseFloat(materiau.unitPrice),
        supplier: materiau.supplier,
        status: materiau.status
      }));

      res.json({
        success: true,
        data: {
          ingredients: formattedIngredients,
          materiaux: formattedMateriaux
        }
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des items:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur'
      });
    }
  },

  // Récupérer tous les mouvements de stock (ingrédients)
  getAllMouvementsStock: async (req, res) => {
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
        fournisseur: mouvement.fournisseur || "",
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
  },

  // Récupérer tous les mouvements de matériaux
  getAllMouvementsMateriaux: async (req, res) => {
    try {
      const mouvements = await MaterialMovement.findAll({
        include: [
          {
            model: Materiau,
            as: "material",
            attributes: ["name"],
          },
        ],
        order: [["date", "DESC"]],
      });

      const result = mouvements.map((mouvement) => ({
        id: mouvement.id,
        materialId: mouvement.materialId,
        materialName: mouvement.material?.name || mouvement.materialName,
        type: mouvement.type,
        quantity: mouvement.quantity,
        unit: mouvement.unit,
        unitPrice: parseFloat(mouvement.unitPrice),
        totalValue: parseFloat(mouvement.totalValue),
        supplier: mouvement.supplier || "",
        reason: mouvement.reason,
        notes: mouvement.notes || "",
        date: mouvement.date.toISOString(),
        projectName: mouvement.projectName || "",
        fromLocation: mouvement.fromLocation || "",
        toLocation: mouvement.toLocation || "",
        user: mouvement.user || ""
      }));

      res.json(result);
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des mouvements de matériaux :",
        error
      );
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // Récupérer les entrées
  getEntries: async (req, res) => {
    try {
      const [stockEntries, materialEntries] = await Promise.all([
        MouvementStock.findAll({
          where: { type: 'entree' },
          include: [{
            model: Ingredient,
            as: 'ingredient',
            attributes: ['nom', 'categorie', 'unite']
          }],
          order: [['date_mouvement', 'DESC']]
        }),
        MaterialMovement.findAll({
          where: { type: 'entry' },
          include: [{
            model: Materiau,
            as: 'material',
            attributes: ['name', 'category', 'unit']
          }],
          order: [['date', 'DESC']]
        })
      ]);

      res.json({
        success: true,
        data: {
          materiaux: materialEntries,
          cuisine: stockEntries
        }
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des entrées:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur'
      });
    }
  },

  // Récupérer les sorties
  getExits: async (req, res) => {
    try {
      const [stockExits, materialExits] = await Promise.all([
        MouvementStock.findAll({
          where: { type: 'sortie' },
          include: [{
            model: Ingredient,
            as: 'ingredient',
            attributes: ['nom', 'categorie', 'unite']
          }],
          order: [['date_mouvement', 'DESC']]
        }),
        MaterialMovement.findAll({
          where: { type: 'exit' },
          include: [{
            model: Materiau,
            as: 'material',
            attributes: ['name', 'category', 'unit']
          }],
          order: [['date', 'DESC']]
        })
      ]);

      res.json({
        success: true,
        data: {
          materiaux: materialExits,
          cuisine: stockExits
        }
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des sorties:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur'
      });
    }
  }
};

module.exports = logisticsController;