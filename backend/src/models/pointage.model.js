module.exports = (sequelize, Sequelize) => {
  const Pointage = sequelize.define('pointage', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employe_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'employes',
        key: 'id'
      }
    },
    date: {
      type: Sequelize.DATEONLY,
      allowNull: false
    },
    heure_arrivee: {
      type: Sequelize.TIME,
      allowNull: false
    },
    heure_depart: {
      type: Sequelize.TIME
    },
    commentaire: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Pointage;
}; 