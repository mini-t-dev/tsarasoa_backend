module.exports = (sequelize, Sequelize) => {
  const BarSupplyRequest = sequelize.define(
    "bar_supply_request",
    {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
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
      quantite_demandee: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      quantite_actuelle: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      quantite_minimum: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      priorite: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: "normale",
      },
      statut: {
        type: Sequelize.ENUM(
          "en_attente",
          "approuvee",
          "commande",
          "receptionne",
          "annulee"
        ),
        allowNull: false,
        defaultValue: "en_attente",
      },
      date_demande: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      date_besoin: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      demandeur: {
        type: Sequelize.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      commentaire: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      fournisseur_suggeste: {
        type: Sequelize.STRING(255),
        allowNull: true,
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
      tableName: "bar_supply_request",
      indexes: [
        {
          fields: ["statut"],
        },
        {
          fields: ["priorite"],
        },
        {
          fields: ["date_besoin"],
        },
      ],
    }
  );

  return BarSupplyRequest;
};
