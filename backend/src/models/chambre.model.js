module.exports = (sequelize, Sequelize) => {
  const Chambre = sequelize.define('chambre', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    number: {
      type: Sequelize.STRING(100),
      allowNull: false
    },
    type: {
      type: Sequelize.STRING(50)
    },
    statut: {
      type: Sequelize.ENUM('available', 'occupied', 'maintenance'),
      defaultValue: 'available'
    },
    price: {
      type: Sequelize.DECIMAL(10, 2)
    },
    capacity: {
      type: Sequelize.DECIMAL(10,2)
    },
    description: {
      type: Sequelize.STRING(250),
    }
  }, {
    timestamps: false,
    tableName: 'chambres'
  });

  return Chambre;
}; 