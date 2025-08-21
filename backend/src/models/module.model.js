module.exports = (sequelize, Sequelize) => {
  const Module = sequelize.define(
    "module",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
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
          min: 1, // ✅ je te conseille 1 → 12 au lieu de 0 → 12
          max: 12,
        },
      },
      montant: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: "Aucune description",
      },
    },
    {
      tableName: "modules",
      timestamps: false,
      underscored: true,
    }
  );

  return Module;
};
