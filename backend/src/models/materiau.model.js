const { DataTypes } = require("sequelize");
module.exports = (sequelize, Sequelize) => {
  const Materiau = sequelize.define(
    "materiau",
    {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        // autoIncrement: true,

        defaultValue: DataTypes.UUIDV4,
        // allowNull: false
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      category: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      unit: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      currentStock: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      minimumThreshold: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      unitPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      supplier: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      lastUpdated: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      status: {
        type: Sequelize.ENUM(
          "available",
          "low_stock",
          "out_of_stock",
          "reserved"
        ),
        allowNull: false,
        defaultValue: "available",
      },
    },
    {
      tableName: "materiaux",
      timestamps: true,
      hooks: {
        beforeUpdate: (materiau, options) => {
          materiau.lastUpdated = new Date();
        },
      },
    },
    {
      timestamps: true,
      underscored: true,
    }
  );

  return Materiau;
};
