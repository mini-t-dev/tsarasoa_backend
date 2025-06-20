module.exports = (sequelize, Sequelize) => {
  const RecipeIngredient = sequelize.define('recipe_ingredient', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    recipe_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'recipes',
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
      type: Sequelize.DECIMAL(10, 3),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    unite: {
      type: Sequelize.STRING(20),
      allowNull: false
    },
    cout: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    }
  }, {
    timestamps: false,
    tableName: 'recipe_ingredients',
    indexes: [
      {
        unique: true,
        fields: ['recipe_id', 'ingredient_id']
      }
    ]
  });

  return RecipeIngredient;
};
