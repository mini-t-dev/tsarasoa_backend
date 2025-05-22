const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ConsommationChantier = sequelize.define('consommation_chantier', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    projet_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'projet_chantiers',
        key: 'id'
      }
    },
    materiau_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'materiaus',
        key: 'id'
      }
    },
    quantite: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    date_consommation: {
      type: DataTypes.DATE,
      allowNull: false
    },
    commentaire: {
      type: DataTypes.TEXT
    }
  }, {
    timestamps: true,
    underscored: true
  });

  ConsommationChantier.associate = (models) => {
    ConsommationChantier.belongsTo(models.projetChantier, {
      foreignKey: 'projet_id',
      as: 'projet'
    });
    ConsommationChantier.belongsTo(models.materiau, {
      foreignKey: 'materiau_id',
      as: 'materiau'
    });
  };

  return ConsommationChantier;
}; 