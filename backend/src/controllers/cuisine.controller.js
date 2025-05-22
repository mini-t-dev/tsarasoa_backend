const db = require('../models');
const Ingredient = db.ingredients;
const MouvementStock = db.mouvementsStock;
const DemandeStock = db.demandesStock;
const Utilisateur = db.utilisateurs;
const { Op } = db.Sequelize;

// -------------- Ingredients Management --------------

// Create a new ingredient
exports.createIngredient = async (req, res) => {
  try {
    const newIngredient = await Ingredient.create(req.body);
    res.status(201).json(newIngredient);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la création de l\'ingrédient'
    });
  }
};

// Get all ingredients
exports.findAllIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.findAll();
    res.status(200).json(ingredients);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la récupération des ingrédients'
    });
  }
};

// Get ingredients below minimum threshold
exports.findLowStock = async (req, res) => {
  try {
    const ingredients = await Ingredient.findAll({
      where: {
        [Op.and]: [
          { seuil_min: { [Op.ne]: null } },
          db.sequelize.literal('stock_actuel < seuil_min')
        ]
      }
    });
    res.status(200).json(ingredients);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la récupération des ingrédients en stock bas'
    });
  }
};

// Get ingredient by ID
exports.findIngredientById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const ingredient = await Ingredient.findByPk(id);
    
    if (!ingredient) {
      return res.status(404).json({ message: `Ingrédient avec ID=${id} non trouvé` });
    }
    
    res.status(200).json(ingredient);
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la récupération de l'ingrédient avec ID=${id}`
    });
  }
};

// Update ingredient
exports.updateIngredient = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [updated] = await Ingredient.update(req.body, {
      where: { id }
    });
    
    if (updated === 0) {
      return res.status(404).json({ message: `Ingrédient avec ID=${id} non trouvé` });
    }
    
    res.status(200).json({ message: 'Ingrédient mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la mise à jour de l'ingrédient avec ID=${id}`
    });
  }
};

// Delete ingredient
exports.deleteIngredient = async (req, res) => {
  const { id } = req.params;
  
  try {
    const deleted = await Ingredient.destroy({
      where: { id }
    });
    
    if (deleted === 0) {
      return res.status(404).json({ message: `Ingrédient avec ID=${id} non trouvé` });
    }
    
    res.status(200).json({ message: 'Ingrédient supprimé avec succès' });
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la suppression de l'ingrédient avec ID=${id}`
    });
  }
};

// -------------- Stock Movements --------------

// Record a stock movement (in or out)
exports.recordStockMovement = async (req, res) => {
  const { ingredient_id, type, quantite, description } = req.body;
  
  try {
    // Check if ingredient exists
    const ingredient = await Ingredient.findByPk(ingredient_id);
    
    if (!ingredient) {
      return res.status(404).json({ message: `Ingrédient avec ID=${ingredient_id} non trouvé` });
    }
    
    // Create transaction
    const result = await db.sequelize.transaction(async (t) => {
      // Create stock movement
      const movement = await MouvementStock.create(
        { ingredient_id, type, quantite, description },
        { transaction: t }
      );
      
      // Update stock level
      let newStock = parseFloat(ingredient.stock_actuel);
      if (type === 'entrée') {
        newStock += parseFloat(quantite);
      } else if (type === 'sortie') {
        newStock -= parseFloat(quantite);
        if (newStock < 0) {
          throw new Error('Stock insuffisant pour cette opération');
        }
      }
      
      await Ingredient.update(
        { stock_actuel: newStock },
        { where: { id: ingredient_id }, transaction: t }
      );
      
      return movement;
    });
    
    res.status(201).json({
      message: 'Mouvement de stock enregistré avec succès',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de l\'enregistrement du mouvement de stock'
    });
  }
};

// Get stock movements for an ingredient
exports.getStockMovements = async (req, res) => {
  const { ingredientId } = req.params;
  
  try {
    const movements = await MouvementStock.findAll({
      where: { ingredient_id: ingredientId },
      order: [['date_mouvement', 'DESC']]
    });
    
    res.status(200).json(movements);
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la récupération des mouvements de stock pour l'ingrédient ID=${ingredientId}`
    });
  }
};

// -------------- Stock Requests --------------

// Create a stock request
exports.createStockRequest = async (req, res) => {
  try {
    const { ingredient_id, quantite, commentaire } = req.body;
    
    // Check if ingredient exists
    const ingredient = await Ingredient.findByPk(ingredient_id);
    
    if (!ingredient) {
      return res.status(404).json({ message: `Ingrédient avec ID=${ingredient_id} non trouvé` });
    }
    
    const newRequest = await DemandeStock.create({
      utilisateur_id: req.userId,
      ingredient_id,
      quantite,
      commentaire
    });
    
    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la création de la demande de stock'
    });
  }
};

// Get all stock requests
exports.getAllStockRequests = async (req, res) => {
  try {
    const requests = await DemandeStock.findAll({
      include: [
        {
          model: Ingredient,
          attributes: ['nom', 'unite']
        },
        {
          model: Utilisateur,
          attributes: ['nom', 'prenom', 'email']
        }
      ],
      order: [['date_demande', 'DESC']]
    });
    
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la récupération des demandes de stock'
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
        attributes: ['nom', 'unite']
      },
      order: [['date_demande', 'DESC']]
    });
    
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la récupération des demandes de stock'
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
        model: Ingredient
      }
    });
    
    if (!request) {
      return res.status(404).json({ message: `Demande de stock avec ID=${id} non trouvée` });
    }
    
    // If approving, check stock and create movement
    if (statut === 'approuvée') {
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
            type: 'sortie',
            quantite: request.quantite,
            description: `Demande #${id} approuvée`
          },
          { transaction: t }
        );
        
        // Update stock level
        let newStock = parseFloat(request.ingredient.stock_actuel) - parseFloat(request.quantite);
        if (newStock < 0) {
          throw new Error('Stock insuffisant pour cette opération');
        }
        
        await Ingredient.update(
          { stock_actuel: newStock },
          { where: { id: request.ingredient_id }, transaction: t }
        );
      });
      
      res.status(200).json({ message: 'Demande de stock approuvée avec succès' });
    } else {
      // Just update status
      await DemandeStock.update(
        { statut, commentaire: commentaire || request.commentaire },
        { where: { id } }
      );
      
      res.status(200).json({ message: 'Demande de stock mise à jour avec succès' });
    }
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la mise à jour de la demande de stock ID=${id}`
    });
  }
}; 