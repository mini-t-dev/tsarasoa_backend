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
    heure_arrivee_normale: {
      type: Sequelize.TIME,
      allowNull: true,
      defaultValue: '08:00:00',
      comment: 'Heure d\'arrivée normale de l\'employé'
    },
    heure_depart_normale: {
      type: Sequelize.TIME,
      allowNull: true,
      defaultValue: '17:00:00',
      comment: 'Heure de départ normale de l\'employé'
    },
    horaires: {
      type: Sequelize.STRING,
      allowNull: true,
      comment: 'Description des horaires (ex: Lundi-Vendredi, 8h-17h)'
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