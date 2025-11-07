module.exports = (sequelize, Sequelize) => {
  const Notification = sequelize.define("Notification", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_employe: {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "employes",
        key: "id",
      },
    },
    titre: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    message: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    type: {
      type: Sequelize.ENUM("error", "warning", "info", "success"),
      allowNull: false,
    },
    module: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    lu: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    donneesLiees: {
      type: Sequelize.JSON,
      defaultValue: {},
    },
  });

  Notification.associate = (models) => {
    Notification.belongsTo(models.employes, {
      foreignKey: "id_employe",
      as: "destinataire",
    });
  };

  return Notification;
};
