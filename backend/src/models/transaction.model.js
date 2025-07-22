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

      module: {
        type: Sequelize.ENUM("rh", "cuisine", "chantier", "booking", "autres"),
        allowNull: false,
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
      timestamps: true,
      underscored: true,
    }
  );

  return Transaction;
};
