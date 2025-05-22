module.exports = (sequelize, Sequelize) => {
  const DemandeStock = sequelize.define('demande_stock', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    utilisateur_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'utilisateurs',
        key: 'id'
      }
    },
    ingredient_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'ingredients',
        key: 'id'
      }
    },
    quantite: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    date_demande: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    statut: {
      type: Sequelize.ENUM('en_attente', 'approuvée', 'rejetée'),
      defaultValue: 'en_attente'
    },
    commentaire: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: false,
    tableName: 'demandes_stock'
  });

  return DemandeStock;
}; 