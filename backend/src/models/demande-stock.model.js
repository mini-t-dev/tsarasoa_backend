module.exports = (sequelize, Sequelize) => {
  const DemandeStock = sequelize.define('demande_stock', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    produit_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'ingredients',
        key: 'id'
      }
    },
    produit_nom: {
      type: Sequelize.STRING(100),
      allowNull: false
    },
    quantite_demandee: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    quantite_actuelle: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    quantite_minimum: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    priorite: {
      type: Sequelize.ENUM('basse', 'normale', 'haute', 'urgente'),
      allowNull: false,
      defaultValue: 'normale'
    },
    statut: {
      type: Sequelize.ENUM('en_attente', 'approuve', 'commande', 'livre', 'annule'),
      allowNull: false,
      defaultValue: 'en_attente'
    },
    date_demande: {
      type: Sequelize.DATEONLY,
      allowNull: false,
      defaultValue: Sequelize.NOW
    },
    date_besoin: {
      type: Sequelize.DATEONLY,
      allowNull: false
    },
    demandeur: {
      type: Sequelize.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    commentaire: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    fournisseur_suggere: {
      type: Sequelize.STRING(255),
      allowNull: true
    },
    prix_estime: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0
      }
    },
    // Champs pour l'approbation
    date_approbation: {
      type: Sequelize.DATEONLY,
      allowNull: true
    },
    
    // Champs pour le rejet/annulation
    date_annulation: {
      type: Sequelize.DATEONLY,
      allowNull: true
    },
    
    // Champs pour la commande
    date_commande: {
      type: Sequelize.DATEONLY,
      allowNull: true
    },
    
  }, {
    timestamps: true, // Ajoute createdAt et updatedAt pour le suivi
    tableName: 'demande_stock',
    indexes: [
      {
        fields: ['produit_id']
      },
      {
        fields: ['statut']
      },
      {
        fields: ['priorite']
      },
      {
        fields: ['date_besoin']
      }
    ]
  });

  return DemandeStock;
};