module.exports = (sequelize, Sequelize) => {
  const TypeActivite = sequelize.define('typeActivite', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    activite_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'activites',
        key: 'id'
      }
    },
    type: {
      type: Sequelize.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 150]
      }
    },
    prix: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
        isDecimal: true
      }
    }
  }, {
    timestamps: true,
    tableName: 'type_activites'
  });

  return TypeActivite;
};
