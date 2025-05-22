module.exports = (sequelize, Sequelize) => {
  const Outillage = sequelize.define('outillage', {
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
    quantite_disponible: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    etat: {
      type: Sequelize.ENUM('bon', 'moyen', 'mauvais'),
      defaultValue: 'bon'
    },
    date_acquisition: {
      type: Sequelize.DATE
    },
    valeur: {
      type: Sequelize.DECIMAL(10, 2)
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Outillage;
}; 