module.exports = (sequelize, Sequelize) => {
  const Conge = sequelize.define('conge', {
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
    date_debut: {
      type: Sequelize.DATE,
      allowNull: false
    },
    date_fin: {
      type: Sequelize.DATE,
      allowNull: false
    },
    type: {
      type: Sequelize.ENUM('annuel', 'maladie', 'maternite', 'exceptionnel'),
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

  return Conge;
}; 