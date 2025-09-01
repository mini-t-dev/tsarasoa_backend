module.exports = (sequelize, Sequelize) => {
  const Reservation = sequelize.define(
    "reservation",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      client_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "clients",
          key: "id",
        },
      },
      chambre_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "chambres",
          key: "id",
        },
      },
      date_debut: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      date_fin: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      statut: {
        type: Sequelize.ENUM("confirme", "en_attente", "annulée"),
        defaultValue: "en_attente",
      },
      number_of_guests: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },
      source: {
        type: Sequelize.STRING(100),
      },
    },
    {
      timestamps: true,
      tableName: "reservations",
    }
  );

  return Reservation;
};
