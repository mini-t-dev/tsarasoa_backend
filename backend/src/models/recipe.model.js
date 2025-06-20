module.exports = (sequelize, Sequelize) => {
  const Recipe = sequelize.define('recipe', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: false
    },
    categorie: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    portions: {
      type: Sequelize.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    },
    temps_preparation: {
      type: Sequelize.INTEGER,
      allowNull: false,
      comment: 'Temps en minutes',
      validate: {
        min: 0
      }
    },
    temps_cuisson: {
      type: Sequelize.INTEGER,
      allowNull: false,
      comment: 'Temps en minutes',
      validate: {
        min: 0
      }
    },
    cout_total: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    prix_vente: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    marge: {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: false,
      comment: 'Marge en pourcentage'
    },
    instructions: {
      type: Sequelize.TEXT,
      allowNull: false,
      comment: 'Instructions stockées en JSON',
      get() {
        const rawValue = this.getDataValue('instructions');
        return rawValue ? JSON.parse(rawValue) : [];
      },
      set(value) {
        this.setDataValue('instructions', JSON.stringify(value));
      }
    },
    statut: {
      type: Sequelize.ENUM('actif', 'inactif'),
      allowNull: false,
      defaultValue: 'actif'
    },
    date_creation: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW
    }
  }, {
    timestamps: true,
    createdAt: 'date_creation',
    updatedAt: 'date_modification',
    tableName: 'recipes'
  });

  return Recipe;
};
