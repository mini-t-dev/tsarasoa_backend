module.exports = (sequelize, Sequelize) => {
  const Chambre = sequelize.define(
    "chambre",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nom_chambre: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      type: {
        type: Sequelize.STRING(50),
      },
      statut: {
        type: Sequelize.ENUM("disponible", "occupée", "maintenance"),
        defaultValue: "disponible",
      },
      prix: {
        type: Sequelize.DECIMAL(10, 2),
      },
    },
    {
      timestamps: false,
      tableName: "chambres",
    }
  );

  return Chambre;
};
