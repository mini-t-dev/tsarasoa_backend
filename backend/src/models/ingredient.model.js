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
    categorie: {
      type: Sequelize.STRING(20),
      allowNull: false
    },
    unite: {
      type: Sequelize.STRING(20),
      allowNull: false
    },
    stock_minimum: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    stock_maximum: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    stock_actuel: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    },
    prix_unitaire: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    fournisseur: {
      type: Sequelize.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    date_peremption: {
      type: Sequelize.DATEONLY,
      allowNull: true
    },
    statut: {
      type: Sequelize.STRING(20),
      allowNull: false,
      defaultValue: 'disponible'
    },
  }, {
    timestamps: false,
    tableName: 'ingredients'
  });

  return Ingredient;
}; 