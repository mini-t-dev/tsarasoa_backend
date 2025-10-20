module.exports = (sequelize, Sequelize) => {
  const Tool = sequelize.define('tools', {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    category: {
      type: Sequelize.ENUM('hand_tools', 'power_tools', 'heavy_machinery', 'measuring', 'safety'),
      allowNull: false,
      validate: {
        isIn: [['hand_tools', 'power_tools', 'heavy_machinery', 'measuring', 'safety']]
      }
    },
    serialNumber: {
      type: Sequelize.STRING,
      allowNull: false,
      // unique: true,
      validate: {
        notEmpty: true,
        len: [1, 100]
      }
    },
    status: {
      type: Sequelize.ENUM('available', 'in_use', 'maintenance', 'damaged', 'lost'),
      allowNull: false,
      defaultValue: 'available',
      validate: {
        isIn: [['available', 'in_use', 'maintenance', 'damaged', 'lost']]
      }
    },
    condition: {
      type: Sequelize.ENUM('excellent', 'good', 'fair', 'poor'),
      allowNull: false,
      defaultValue: 'good',
      validate: {
        isIn: [['excellent', 'good', 'fair', 'poor']]
      }
    },
    purchasePrice: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    quantity: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 0
      }
    },
    supplier: {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    currentProject: {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    purchaseDate: {
      type: Sequelize.DATE,
      allowNull: false,
      validate: {
        isDate: true,
      }
    },
    purchasePrice: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: true,
        min: 0
      }
    },
    lastMaintenance: {
      type: Sequelize.DATE,
      allowNull: true,
      validate: {
        isDate: true
      }
    }
  }, {
    tableName: 'tools',
    timestamps: true,
    indexes: [
      {
        fields: ['serialNumber'],
        unique: true
      },
      {
        fields: ['category']
      },
      {
        fields: ['status']
      },
      {
        fields: ['condition']
      }
    ]
  });

  return Tool;
};
