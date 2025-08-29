// models/stockMovement.js
module.exports = (sequelize, Sequelize) => {
  const StockMovement = sequelize.define(
    "bar_stock_movement",
    {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      ingredient_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "drink_products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      type: {
        type: Sequelize.ENUM("entree", "sortie", "ajustement", "perte"),
        allowNull: false,
      },
      quantite: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      fournisseur: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      quantite_avant: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      quantite_apres: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      motif: {
        type: Sequelize.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      utilisateur: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      commentaire: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      date_mouvement: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      date_creation: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    },
    {
      timestamps: false,
      tableName: "bar_stock_movements",
    }
  );

  return StockMovement;
};
