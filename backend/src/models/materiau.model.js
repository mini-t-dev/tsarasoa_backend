module.exports = (sequelize, Sequelize) => {
  const Materiau = sequelize.define('materiau', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING,
      allowNull: false
    },
    description: {
      type: Sequelize.TEXT
    },
    unite: {
      type: Sequelize.STRING,
      allowNull: false
    },
    prix_unitaire: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    stock_disponible: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Materiau;
}; 