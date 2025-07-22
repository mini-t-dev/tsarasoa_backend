module.exports = (sequelize, Sequelize) => {
  const JournalComptable = sequelize.define(
    "journal_comptable",
    {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      date: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      numero_piece: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      compte: {
        type: Sequelize.STRING, // ou ENUM ou FK plus tard
        allowNull: false,
      },

      libelle: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      debit: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0,
      },

      credit: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0,
      },

      reference: {
        type: Sequelize.STRING,
      },

      commentaire: {
        type: Sequelize.TEXT,
      },

      transaction_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "transactions",
          key: "id",
        },
        onDelete: "SET NULL",
      },

      type_ecriture: {
        type: Sequelize.ENUM("auto", "manuelle"),
        defaultValue: "auto",
      },
    },
    {
      timestamps: true,
      underscored: true,
    }
  );

  return JournalComptable;
};
