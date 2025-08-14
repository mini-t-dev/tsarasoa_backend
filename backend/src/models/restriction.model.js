const { DataTypes } = require("sequelize");
const db = require(".");

module.exports = (sequelize, Sequelize) => {
  const Restriction = sequelize.define("Restriction", {
    customType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    notes: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reservationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "reservations",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
  });

  return Restriction;
};
