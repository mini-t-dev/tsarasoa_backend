module.exports = (sequelize, Sequelize) => {
  const Employe = sequelize.define('employe', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: Sequelize.STRING,
      allowNull: false
    },
    prenom: {
      type: Sequelize.STRING,
      allowNull: false
    },
    date_naissance: {
      type: Sequelize.DATE
    },
    adresse: {
      type: Sequelize.STRING
    },
    telephone: {
      type: Sequelize.STRING
    },
    email: {
      type: Sequelize.STRING,
      validate: {
        isEmail: true
      }
    },
    horaires: {
      type: Sequelize.STRING
    },
    poste: {
      type: Sequelize.STRING,
      allowNull: false
    },
    date_embauche: {
      type: Sequelize.DATE,
      allowNull: false
    },
    salaire_base: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false
    },
    statut: {
      type: Sequelize.ENUM('actif', 'inactif'),
      defaultValue: 'actif'
    }
  }, {
    timestamps: true,
    underscored: true
  });

  // Méthode de recherche statique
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