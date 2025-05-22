module.exports = (sequelize, Sequelize) => {
  const Client = sequelize.define('client', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING(100),
      allowNull: false
    },
    prenom: {
      type: Sequelize.STRING(100),
      allowNull: false
    },
    email: {
      type: Sequelize.STRING(150),
      validate: {
        isEmail: true
      }
    },
    telephone: {
      type: Sequelize.STRING(20)
    }
  }, {
    timestamps: false,
    tableName: 'clients'
  });

  return Client;
}; 