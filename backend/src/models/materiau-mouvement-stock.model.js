module.exports = (sequelize, Sequelize) => {
  const MaterialMovement = sequelize.define(
    "materialMovement",
    {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      materialId: {
        type: Sequelize.UUID,
        allowNull: false,
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      materialName: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      type: {
        type: Sequelize.ENUM("entry", "exit", "transfer", "return"),
        allowNull: false,
        validate: {
          isIn: [["entry", "exit", "transfer", "return"]],
        },
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      unit: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      projectId: {
        type: Sequelize.UUID,
        allowNull: true,
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      projectName: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      fromLocation: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      toLocation: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      supplier: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      date: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      user: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      reason: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      unitPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      totalValue: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
    },
    {
      tableName: "material_movements",
      timestamps: true,
      hooks: {
        beforeCreate: (movement, options) => {
          // Calculer automatiquement la valeur totale
          movement.totalValue = movement.quantity * movement.unitPrice;
        },
        beforeUpdate: (movement, options) => {
          // Recalculer la valeur totale si quantity ou unitPrice change
          if (movement.changed("quantity") || movement.changed("unitPrice")) {
            movement.totalValue = movement.quantity * movement.unitPrice;
          }
        },
      },
      indexes: [
        {
          fields: ["materialId"],
        },
        {
          fields: ["type"],
        },
        {
          fields: ["date"],
        },
        {
          fields: ["projectId"],
        },
      ],
    }
  );

  // Définir les associations
  MaterialMovement.associate = (models) => {
    // Association avec Materiau
    MaterialMovement.belongsTo(models.Materiau, {
      foreignKey: "materialId",
      as: "material",
    });

    // Association avec Project (si vous avez un modèle Project)
    if (models.Project) {
      MaterialMovement.belongsTo(models.Project, {
        foreignKey: "projectId",
        as: "project",
      });
    }
  };

  return MaterialMovement;
};
