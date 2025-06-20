module.exports = (sequelize, Sequelize) => {
  const Facture = sequelize.define('facture', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    client_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'id'
      }
    },
    numero: {
      type: Sequelize.STRING,
      allowNull: false,
      // unique: true
    },
    date_emission: {
      type: Sequelize.DATE,
      allowNull: false
    },
    date_echeance: {
      type: Sequelize.DATE,
      allowNull: false
    },
    montant_ht: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    tva: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    montant_ttc: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    statut: {
      type: Sequelize.ENUM('en_attente', 'payee', 'annulee'),
      defaultValue: 'en_attente'
    },
    commentaire: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Facture;
}; 