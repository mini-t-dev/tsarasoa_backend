module.exports = (sequelize, Sequelize) => {
  const ReservationActivite = sequelize.define('reservationActivite', {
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
    type_activite_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'type_activites',
        key: 'id'
      }
    },
  }, {
    timestamps: true,
    tableName: 'reservation_activites',
    indexes: [
      {
        unique: true,
        fields: ['reservation_id', 'type_activite_id'],
        name: 'unique_reservation_type_activite'
      }
    ]
  });

  return ReservationActivite;
};
