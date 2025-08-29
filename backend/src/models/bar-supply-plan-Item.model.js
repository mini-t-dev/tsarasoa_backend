module.exports = (sequelize, Sequelize) => {
  const SupplyPlanItem = sequelize.define(
    "bar_supply_plan_item",
    {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      supply_plan_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "bar_supply_plan",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      produit_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "drink_products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      produit_nom: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      quantite_prevue: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      frequence: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      fournisseur: {
        type: Sequelize.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      prix_estime: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
    },
    {
      timestamps: false,
      tableName: "bar_supply_plan_item",
    }
  );

  return SupplyPlanItem;
};
