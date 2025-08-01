const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Calendrier = sequelize.define('Calendrier', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: true
      }
    },
    titre: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'calendriers',
    timestamps: true,
    indexes: [
      {
        fields: ['date']
      }
    ]
  });

  return Calendrier;
};