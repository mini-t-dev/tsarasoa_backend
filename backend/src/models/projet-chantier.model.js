module.exports = (sequelize, Sequelize) => {
  const ProjetChantier = sequelize.define('projet_chantier', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING,
      allowNull: false
    },
    description: {
      type: Sequelize.TEXT
    },
    date_debut: {
      type: Sequelize.DATE,
      allowNull: false
    },
    date_fin_prevue: {
      type: Sequelize.DATE
    },
    budget: {
      type: Sequelize.DECIMAL(10, 2)
    },
    statut: {
      type: Sequelize.ENUM('en_cours', 'termine', 'suspendu'),
      defaultValue: 'en_cours'
    },
    responsable_id: {
      type: Sequelize.INTEGER,
      references: {
        model: 'employes',
        key: 'id'
      }
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return ProjetChantier;
}; 