module.exports = (sequelize, Sequelize) => {
  const Module = sequelize.define(
    "module",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      module: {
        type: Sequelize.STRING,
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
      tableName: "modules",
      timestamps: false,
    }
  );

  return Module;
};
