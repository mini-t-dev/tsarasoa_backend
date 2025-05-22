module.exports = (sequelize, Sequelize) => {
  const Prestation = sequelize.define('prestation', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    reservation_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'reservations',
        key: 'id'
      }
    },
    type: {
      type: Sequelize.STRING(100),
      allowNull: false
    },
    description: {
      type: Sequelize.TEXT
    },
    prix: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    }
  }, {
    timestamps: false,
    tableName: 'prestations'
  });

  return Prestation;
}; 