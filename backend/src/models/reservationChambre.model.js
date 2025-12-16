// module.exports = (sequelize, Sequelize) => {
//   const ReservationChambre = sequelize.define(
//     "reservation_chambre",
//     {
//       // Les clés primaires (reservation_id, chambre_id) seront ajoutées automatiquement par Sequelize
//       // dans la table de jonction grâce à la relation belongsToMany.
//       // On peut ajouter des champs supplémentaires ici si nécessaire, par exemple:
//       // prix_au_moment_de_la_reservation: {
//       //   type: Sequelize.DECIMAL(10, 2),
//       //   allowNull: true
//       // }
//     },
//     {
//       timestamps: true,
//       tableName: "reservation_chambres",

//       id: false,
//     }
//   );

//   return ReservationChambre;
// };
module.exports = (sequelize, Sequelize) => {
  const ReservationChambre = sequelize.define(
    "reservation_chambre",
    {
      // Supprimer l'id auto-incrémenté
      // La clé primaire sera la combinaison de reservation_id + chambre_id
      reservation_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "reservations",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      chambre_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "chambres",
          key: "id",
        },
      },
      nombre_nuits: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },
      prix_unitaire: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      quantite: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
      },
    },
    {
      timestamps: true,
      tableName: "reservation_chambres",
    }
  );

  return ReservationChambre;
};