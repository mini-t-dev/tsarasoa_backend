// models/drinkProduct.js
module.exports = (sequelize, Sequelize) => {
  const DrinkProduct = sequelize.define(
    "drink_product",
    {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      nom: {
        type: Sequelize.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      categorie: {
        type: Sequelize.ENUM(
          "Spiritueux",
          "Vins",
          "Bières",
          "Softs",
          "Sirops",
          "Mixers",
          "Champagnes"
        ),
        allowNull: false,
      },
      type_boisson: {
        type: Sequelize.ENUM("Alcoolisé", "Non-alcoolisé"),
        allowNull: false,
      },
      degre_alcool: {
        type: Sequelize.DECIMAL(4, 2),
        allowNull: true,
        validate: {
          min: 0,
          max: 100,
        },
      },
      stock_actuel: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      stock_minimum: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      stock_maximum: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      unite: {
        type: Sequelize.ENUM("L", "ml", "bouteille", "canette", "kg", "cageot"),
        allowNull: false,
      },
      prix_unitaire: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      prix_vente: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        validate: {
          min: 0,
        },
      },
      fournisseur: {
        type: Sequelize.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      date_peremption: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      statut: {
        type: Sequelize.ENUM("disponible", "alerte", "rupture", "perime"),
        allowNull: false,
        defaultValue: "disponible",
      },
      volume_bouteille: {
        type: Sequelize.INTEGER,
        allowNull: true,
        validate: {
          min: 0,
        },
      },
      marque: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      origine: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      date_creation: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      date_modification: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    },
    {
      timestamps: false,
      tableName: "drink_products",
      hooks: {
        beforeUpdate: (product) => {
          product.date_modification = new Date();
        },
      },
    }
  );

  return DrinkProduct;
};
