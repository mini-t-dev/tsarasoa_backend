module.exports = (sequelize, Sequelize) => {
  const Transaction = sequelize.define('transaction', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    facture_id: {
      type: Sequelize.INTEGER,
      references: {
        model: 'factures',
        key: 'id'
      }
    },
    type: {
      type: Sequelize.ENUM('entree', 'sortie'),
      allowNull: false
    },
    montant: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    date_transaction: {
      type: Sequelize.DATE,
      allowNull: false
    },
    mode_paiement: {
      type: Sequelize.ENUM('especes', 'cheque', 'virement', 'carte'),
      allowNull: false
    },
    reference: {
      type: Sequelize.STRING
    },
    description: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return Transaction;
}; 