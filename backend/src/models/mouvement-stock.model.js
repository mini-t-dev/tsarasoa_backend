module.exports = (sequelize, Sequelize) => {
  const MouvementStock = sequelize.define('mouvement_stock', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    ingredient_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'ingredients',
        key: 'id'
      }
    },
    type: {
      type: Sequelize.ENUM('entrée', 'sortie'),
      allowNull: false
    },
    quantite: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    date_mouvement: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    description: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: false,
    tableName: 'mouvements_stock'
  });

  return MouvementStock;
}; 