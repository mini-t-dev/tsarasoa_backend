module.exports = (sequelize, Sequelize) => {
  const Ingredient = sequelize.define('ingredient', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING(100),
      allowNull: false
    },
    unite: {
      type: Sequelize.STRING(20),
      allowNull: false
    },
    seuil_min: {
      type: Sequelize.DECIMAL(10, 2)
    },
    date_peremption: {
      type: Sequelize.DATEONLY
    },
    stock_actuel: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    }
  }, {
    timestamps: false,
    tableName: 'ingredients'
  });

  return Ingredient;
}; 