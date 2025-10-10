module.exports = (sequelize, Sequelize) => {
  const Commentaire = sequelize.define(
    "commentaire",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      // user_id: {
      //   type: Sequelize.INTEGER,
      //   allowNull: false,
      // },
      user: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      texte: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },
    },
    {
      timestamps: false,
      tableName: "commentaires",
    }
  );

  return Commentaire;
};
