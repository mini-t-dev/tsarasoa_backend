module.exports = (sequelize, Sequelize) => {
  const JournalComptable = sequelize.define('journal_comptable', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    date: {
      type: Sequelize.DATE,
      allowNull: false
    },
    numero_piece: {
      type: Sequelize.STRING,
      allowNull: false
    },
    compte: {
      type: Sequelize.STRING,
      allowNull: false
    },
    libelle: {
      type: Sequelize.STRING,
      allowNull: false
    },
    debit: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    },
    credit: {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0
    },
    reference: {
      type: Sequelize.STRING
    },
    commentaire: {
      type: Sequelize.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  return JournalComptable;
}; 