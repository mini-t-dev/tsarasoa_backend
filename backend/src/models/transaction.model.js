const { DataTypes } = require("sequelize");

module.exports = (sequelize, Sequelize) => {
  const Transaction = sequelize.define(
    "transaction",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      type: {
        type: Sequelize.ENUM("entree", "sortie"),
        allowNull: false,
      },

      module_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "modules",
          key: "id",
        },
      },

      montant: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },

      date_transaction: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },

      modified_by: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      mode_paiement: {
        type: Sequelize.ENUM(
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
    },
    {
      tableName: "transactions",
      timestamps: true,
      underscored: true,
    }
  );

  return Transaction;
};
