const { DataTypes } = require("sequelize");

module.exports = (sequelize, Sequelize) => {
  const Transaction = sequelize.define(
    "transaction",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      type: {
        type: DataTypes.ENUM("entree", "sortie", "vente", "achat", "revenue", "expense"),
        allowNull: false,
      },

      module_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "modules",
          key: "id",
        },
      },

      montant: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      date_transaction: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
      },

      modified_by: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      mode_paiement: {
        type: DataTypes.ENUM(
          "MVola",
          "OrangeMoney",
          "espece",
          "virement_bancaire",
          "cheque",
          "autre"
        ),
        allowNull: false,
        defaultValue: "espece",
      },

      reference: {
        type: DataTypes.STRING,
        allowNull: true,
      }
    },
    {
      tableName: "transactions",
      timestamps: true,
      underscored: true,
    }
  );

  return Transaction;
};