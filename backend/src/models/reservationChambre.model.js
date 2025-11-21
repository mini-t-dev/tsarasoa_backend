module.exports = (sequelize, Sequelize) => {
  const ReservationChambre = sequelize.define(
    "reservation_chambre",
    {
      // Les clés primaires (reservation_id, chambre_id) seront ajoutées automatiquement par Sequelize
      // dans la table de jonction grâce à la relation belongsToMany.
      // On peut ajouter des champs supplémentaires ici si nécessaire, par exemple:
      // prix_au_moment_de_la_reservation: {
      //   type: Sequelize.DECIMAL(10, 2),
      //   allowNull: true
      // }
    },
    {
      timestamps: true,
      tableName: "reservation_chambres",

      id: false,
    }
  );

  return ReservationChambre;
};
