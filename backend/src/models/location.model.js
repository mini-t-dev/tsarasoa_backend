module.exports = (sequelize, Sequelize) => {
  const Location = sequelize.define("locations", {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    type: {
      type: Sequelize.ENUM("bungalow", "restaurant", "bar", "piscine", "jardin", "autre"),
      allowNull: false,
      validate: {
        isIn: [["bungalow", "restaurant", "bar", "piscine", "jardin", "autre"]]
      }
    },
    capacity: {
      type: Sequelize.INTEGER,
      allowNull: true,
      validate: {
        min: 0
      }
    },
    status: {
      type: Sequelize.ENUM("available", "occupied", "maintenance"),
      allowNull: false,
      defaultValue: "available",
      validate: {
        isIn: [["available", "occupied", "maintenance"]]
      }
    },
    currentGuests: {
      type: Sequelize.ARRAY(Sequelize.STRING),
      defaultValue: []
    }
  });

  Location.associate = (models) => {
    Location.belongsToMany(models.clients, {
      through: "location_clients",
      as: "guests"
    });
  };

  return Location;
};