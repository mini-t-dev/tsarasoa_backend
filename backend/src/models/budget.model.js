module.exports = (sequelize, Sequelize) => {
  const Budget = sequelize.define(
    "budget",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      module: {
        type: Sequelize.ENUM("rh", "cuisine", "chantier", "booking", "autres"),
        allowNull: false,
      },
      annee: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      mois: {
        type: Sequelize.INTEGER,
        allowNull: false,
        validate: {
          min: 0,
          max: 12,
        },
      },
      montant: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
    },
    {
      tableName: "budgets",
      timestamps: false,
    }
  );

  return Budget;
};
