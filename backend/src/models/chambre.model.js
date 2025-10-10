module.exports = (sequelize, Sequelize) => {
  const Chambre = sequelize.define("chambre", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    type: {
      type: Sequelize.STRING(50),
    },
    number: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    statut: {
      type: Sequelize.ENUM("available", "occupied", "maintenance"),
      defaultValue: "available",
    },
    // price removed; prices are managed in chambre_tarifs by season
    image: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    capacity: {
      type: Sequelize.DECIMAL(10, 2),
    },
    description: {
      type: Sequelize.STRING(250),
    },
  });

  return Chambre;
};
