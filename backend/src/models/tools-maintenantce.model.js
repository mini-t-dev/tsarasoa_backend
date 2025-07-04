module.exports = (sequelize, Sequelize) => {
  const MaintenanceRecord = sequelize.define('maintenance_records', {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    toolId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'tools',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    type: {
      type: Sequelize.ENUM('preventive', 'corrective', 'emergency'),
      allowNull: false,
      validate: {
        isIn: [['preventive', 'corrective', 'emergency']]
      }
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 2000]
      }
    },
    cost: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: true,
        min: 0
      }
    },
    performedBy: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    performedDate: {
      type: Sequelize.DATE,
      allowNull: false,
      validate: {
        isDate: true,
      }
    },
    partsReplaced: {
      type: Sequelize.JSON,
      allowNull: false,
      defaultValue: [],
      validate: {
        isArray(value) {
          if (!Array.isArray(value)) {
            throw new Error('partsReplaced must be an array');
          }
        }
      }
    },
    notes: {
      type: Sequelize.TEXT,
      allowNull: false,
      defaultValue: '',
      validate: {
        len: [0, 2000]
      }
    }
  }, {
    tableName: 'maintenance_records',
    timestamps: true,
    indexes: [
      {
        fields: ['toolId']
      },
      {
        fields: ['type']
      },
      {
        fields: ['performedDate']
      },
      {
        fields: ['performedBy']
      }
    ]
  });

  
  return MaintenanceRecord;
};
