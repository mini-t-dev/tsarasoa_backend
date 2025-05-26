const db = require('../models');
const Client = db.clients;

// Créer un nouveau client
exports.create = async (req, res) => {
  try {
    const newClient = await Client.create(req.body);
    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la création du client'
    });
  }
};

// Get tous les clients
exports.findAll = async (req, res) => {
  try {
    const clients = await Client.findAll();
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la récupération des clients'
    });
  }
};

// Rechercher des clients par nom, email ou téléphone
exports.search = async (req, res) => {
  const { term } = req.query;
  
  if (!term) {
    return res.status(400).json({ message: 'Terme de recherche requis' });
  }
  
  try {
    const clients = await Client.findAll({
      where: {
        [db.Sequelize.Op.or]: [
          { 
            nom: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          },
          { 
            prenom: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          },
          { 
            email: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          },
          { 
            telephone: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          }
        ]
      }
    });
    
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la recherche des clients'
    });
  }
};

// Get un client par son ID
exports.findOne = async (req, res) => {
  const { id } = req.params;
  
  try {
    const client = await Client.findByPk(id);
    
    if (!client) {
      return res.status(404).json({ message: `Client avec ID=${id} non trouvé` });
    }
    
    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la récupération du client avec ID=${id}`
    });
  }
};

// Update un client
exports.update = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [updated] = await Client.update(req.body, {
      where: { id }
    });
    
    if (updated === 0) {
      return res.status(404).json({ message: `Client avec ID=${id} non trouvé` });
    }
    
    res.status(200).json({ message: 'Client mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la mise à jour du client avec ID=${id}`
    });
  }
};

// Delete un client
exports.delete = async (req, res) => {
  const { id } = req.params;
  
  try {
    const deleted = await Client.destroy({
      where: { id }
    });
    
    if (deleted === 0) {
      return res.status(404).json({ message: `Client avec ID=${id} non trouvé` });
    }
    
    res.status(200).json({ message: 'Client supprimé avec succès' });
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la suppression du client avec ID=${id}`
    });
  }
}; 