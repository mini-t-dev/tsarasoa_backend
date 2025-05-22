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
    mois: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    annee: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    salaire_base: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    heures_supplementaires: {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0
    },
    montant_heures_sup: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    },
    primes: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    },
    deductions: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    },
    net_a_payer: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    statut: {
      type: Sequelize.ENUM('en_cours', 'valide', 'paye'),
      defaultValue: 'en_cours'
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return BulletinPaie;
}; 