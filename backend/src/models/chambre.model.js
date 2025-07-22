module.exports = (sequelize, Sequelize) => {
  const Chambre = sequelize.define(
    "chambre",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nom_chambre: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      type: {
        type: Sequelize.STRING(50),
      },
      number: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      statut: {
        type: Sequelize.ENUM('available', 'occupied', 'maintenance'),
        defaultValue: 'available'
      },
      price: {
        type: Sequelize.DECIMAL(10, 2)
      },
      capacity: {
        type: Sequelize.DECIMAL(10,2)
      },
      description: {
        type: Sequelize.STRING(250),
      }

    },
  );

  return Chambre;
};
