module.exports = (sequelize, Sequelize) => {
  const BulletinPaie = sequelize.define('bulletin_paie', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employe_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'employes',
        key: 'id'
      }
    },
    periode_debut: {
      type: Sequelize.DATEONLY,
      allowNull: false
    },
    periode_fin: {
      type: Sequelize.DATEONLY,
      allowNull: false
    },
    salaire_base: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    heures_prevues: {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: false
    },
    heures_travaillees: {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: false
    },
    heures_absences: {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0
    },
    minutes_retard_total: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    salaire_brut: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    salaire_net: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    details_calcul: {
      type: Sequelize.JSON, // Stockage des détails de calcul
      allowNull: true
    },
    statut: {
      type: Sequelize.ENUM('brouillon', 'valide', 'paye'),
      defaultValue: 'brouillon'
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return BulletinPaie;
}; 