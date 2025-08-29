module.exports = (sequelize, Sequelize) => {
  const BarSupplyPlan = sequelize.define(
    "bar_supply_plan",
    {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      periode: {
        type: Sequelize.STRING(50),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      type: {
        type: Sequelize.ENUM("hebdomadaire", "mensuel"),
        allowNull: false,
      },
      statut: {
        type: Sequelize.ENUM(
          "brouillon",
          "valide",
          "en_cours",
          "termine",
          "annule"
        ),
        allowNull: false,
        defaultValue: "brouillon",
      },
      date_creation: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      date_validation: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    },
    {
      timestamps: false,
      tableName: "bar_supply_plan",
    }
  );

  return BarSupplyPlan;
};
