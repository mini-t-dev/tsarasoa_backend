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
      // chambre_id: {
      //   type: Sequelize.INTEGER,
      //   allowNull: true,
      //   references: {
      //     model: "chambres",
      //     key: "id",
      //   },
      // },
      date_debut: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      date_fin: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      heure_arrivee: {
        type: Sequelize.TIME,
        allowNull: true,
        defaultValue: "14:00:00",
      },
      heure_depart: {
        type: Sequelize.TIME,
        allowNull: true,
        defaultValue: "12:00:00",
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
      montant_total: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true,
        defaultValue: 0,
      },
    },
    {
      timestamps: true,
      tableName: "reservations",
    }
  );

  return Reservation;
};
