module.exports = (sequelize, Sequelize) => {
  const SupplyPlan = sequelize.define('supply_plan', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    periode: {
      type: Sequelize.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    type: {
      type: Sequelize.ENUM('hebdomadaire', 'mensuel'),
      allowNull: false
    },
    statut: {
      type: Sequelize.ENUM('brouillon', 'valide', 'execute'),
      allowNull: false,
      defaultValue: 'brouillon'
    },
    date_creation: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW
    },
    date_validation: {
      type: Sequelize.DATE,
      allowNull: true
    }
  }, {
    timestamps: true,
    createdAt: 'date_creation',
    updatedAt: 'date_modification',
    tableName: 'supply_plans'
  });

  return SupplyPlan;
};
