module.exports = (sequelize, Sequelize) => {
  const Utilisateur = sequelize.define(
    "utilisateur",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nom: {
        type: Sequelize.STRING(100),
      },
      prenom: {
        type: Sequelize.STRING(100),
      },
      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
        validate: {
          isEmail: true,
        },
      },
      mot_de_passe: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      role: {
        type: Sequelize.ENUM(
          "admin",
          "reception",
          "cuisine",
          "chantier",
          "bar",
          "rh",
          "comptabilite" // ligne ajouter ici
        ),
        defaultValue: "reception",
      },
      statut: {
        type: Sequelize.ENUM("actif", "inactif"),
        defaultValue: "actif",
        allowNull: true,
      },
      date_creation: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    },
    {
      timestamps: false,
      tableName: "utilisateurs",
    }
  );

  return Utilisateur;
};
