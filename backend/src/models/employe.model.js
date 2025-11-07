module.exports = (sequelize, Sequelize) => {
  const Employe = sequelize.define('employe', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING,
      allowNull: true
    },
    prenom: {
      type: Sequelize.STRING,
      allowNull: true
    },
    date_naissance: {
      type: Sequelize.DATE,
      allowNull: true
    },
    adresse: {
      type: Sequelize.STRING,
      allowNull: true
    },
    telephone: {
      type: Sequelize.STRING,
      allowNull: true
    },
    email: {
      type: Sequelize.STRING,
      allowNull: true,
      validate: {
        isEmail: true
      }
    },
    horaires: {
      type: Sequelize.STRING,
      allowNull: true
    },
    poste: {
      type: Sequelize.STRING,
      allowNull: true
    },
    date_embauche: {
      type: Sequelize.DATE,
      allowNull: true
    },
    salaire_base: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true
    },
    statut: {
      type: Sequelize.ENUM('actif', 'inactif'),
      defaultValue: 'actif'
    }
  }, {
    timestamps: true,
    underscored: true
  });

  // Méthode de recherche statique inchangée
  Employe.search = async function(searchTerm) {
    const { Op } = Sequelize;
    return this.findAll({
      where: {
        [Op.or]: [
          { nom: { [Op.like]: `%${searchTerm}%` } },
          { prenom: { [Op.like]: `%${searchTerm}%` } },
          { poste: { [Op.like]: `%${searchTerm}%` } }
        ]
      },
      include: ['pointages']
    });
  };

  return Employe;
};