module.exports = (sequelize, Sequelize) => {
  const ChambreTarif = sequelize.define(
    "chambre_tarif",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      chambre_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      saison: {
        type: Sequelize.ENUM("high", "low"),
        allowNull: false,
      },
      prix: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      actif: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      timestamps: false,
      tableName: "chambre_tarifs",
      indexes: [
        {
          unique: true,
          fields: ["chambre_id", "saison"],
        },
      ],
    }
  );

  return ChambreTarif;
};


