module.exports = (sequelize, Sequelize) => {
  const Avance = sequelize.define('avance', {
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
    montant: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    date_avance: {
      type: Sequelize.DATE,
      allowNull: false
    },
    statut: {
      type: Sequelize.ENUM('en_attente', 'approuve', 'refuse'),
      defaultValue: 'en_attente'
    },
    commentaire: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Avance;
}; 