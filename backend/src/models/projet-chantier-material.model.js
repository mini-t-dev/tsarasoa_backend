const { DataTypes } = require("sequelize");

module.exports = (sequelize, Sequelize) => {
  const ProjectMaterial = sequelize.define('projectMaterial', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      // autoIncrement: true,
      allowNull: false,
      defaultValue:DataTypes.UUIDV4
    },
    projectId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'projet_chantiers',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    materialId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'materiaux',
        key: 'id'
      }
    },
    materialName: {
      type: Sequelize.STRING,
      allowNull: false
    },
    quantityAllocated: {
      type: Sequelize.DECIMAL(10, 3),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    quantityUsed: {
      type: Sequelize.DECIMAL(10, 3),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        isNotGreaterThanAllocated(value) {
          if (value > this.quantityAllocated) {
            throw new Error('La quantité utilisée ne peut pas dépasser la quantité allouée');
          }
        }
      }
    },
    unit: {
      type: Sequelize.STRING,
      allowNull: false
    },
    unitPrice: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    totalCost: {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    }
  }, {
    tableName: 'project_materials',
    timestamps: true,
    hooks: {
      beforeSave: (projectMaterial, options) => {
        // Calculer automatiquement le coût total
        projectMaterial.totalCost = projectMaterial.quantityAllocated * projectMaterial.unitPrice;
      }
    }
  });

  return ProjectMaterial;
};