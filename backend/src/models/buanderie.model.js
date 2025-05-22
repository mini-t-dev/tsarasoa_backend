module.exports = (sequelize, Sequelize) => {
  const Buanderie = sequelize.define('buanderie', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    chambre_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'chambres',
        key: 'id'
      }
    },
    date_reception: {
      type: Sequelize.DATE,
      allowNull: false
    },
    date_retour: {
      type: Sequelize.DATE
    },
    statut: {
      type: Sequelize.ENUM('en_cours', 'termine'),
      defaultValue: 'en_cours'
    },
    commentaire: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Buanderie;
}; 