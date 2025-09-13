module.exports = (sequelize, Sequelize) => {
  const ProjetChantier = sequelize.define('projet_chantier', {
    id: {
      type: Sequelize.UUID,           // Changé de INTEGER à UUID
      defaultValue: Sequelize.UUIDV4, // Génère automatiquement un UUID
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    client: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    location: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    startDate: {
      type: Sequelize.DATE,
      allowNull: false,
      field: 'start_date'
    },
    endDate: {
      type: Sequelize.DATE,
      allowNull: false,
      field: 'end_date',
      validate: {
        isAfterStartDate(value) {
          if (value <= this.startDate) {
            throw new Error('La date de fin doit être après la date de début');
          }
        }
      }
    },
    status: {
      type: Sequelize.ENUM('planning', 'in_progress', 'on_hold', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'planning'
    },
    progress: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    budget: {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    spent: {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    manager: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true
    }
  }, {
    timestamps: true,
    underscored: true,
    tableName: 'projet_chantiers'
  });

  return ProjetChantier;
};