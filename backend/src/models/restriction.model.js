const { DataTypes } = require("sequelize");

module.exports = (sequelize, Sequelize) => {
  const Restriction = sequelize.define("Restriction", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    customType: {
      type: DataTypes.STRING(255), // Spécifiez la longueur
      allowNull: false,
    },
    notes: {
      type: DataTypes.STRING(255), // Spécifiez la longueur
      allowNull: true,
    },
    reservationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      // Retirez les références d'ici, elles seront gérées dans associate
    },
  }, {
    tableName: 'Restrictions', // Nom explicite de la table
    timestamps: true, // Pour createdAt et updatedAt
  });

  // Définir les associations dans une fonction séparée
  Restriction.associate = function(models) {
    Restriction.belongsTo(models.Reservation, {
      foreignKey: 'reservationId',
      as: 'reservation',
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
      // Donnez un nom unique à la contrainte
      constraints: true,
      foreignKeyConstraint: true
    });
  };

  return Restriction;
};