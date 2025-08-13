const { DataTypes } = require("sequelize");
const db = require(".");

module.exports = (sequelize, Sequelize) => {
  const Restriction = sequelize.define("Restriction", {
    cystomType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    note: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reservationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Reservations", // nom exact du modèle de réservation
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
  });

  return Restriction;
};
