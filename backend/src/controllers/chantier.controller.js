const db = require('../models');
const ProjetChantier = db.projetsChantier;
const Materiau = db.materiaux;
const ConsommationChantier = db.consommationChantier;
const Outillage = db.outillages;

// Create un nouveau projet
exports.createProjet = async (req, res) => {
  try {
    const projet = await ProjetChantier.create(req.body);
    res.status(201).json(projet);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get tous les projets
exports.getAllProjets = async (req, res) => {
  try {
    const projets = await ProjetChantier.findAll({
      include: [{
        model: db.employes,
        as: 'responsable'
      }]
    });
    res.json(projets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get un projet par son ID
exports.getProjetById = async (req, res) => {
  try {
    const projet = await ProjetChantier.findByPk(req.params.id, {
      include: [{
        model: db.employes,
        as: 'responsable'
      }]
    });
    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }
    res.json(projet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update un projet
exports.updateProjet = async (req, res) => {
  try {
    const projet = await ProjetChantier.findByPk(req.params.id);
    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }
    await projet.update(req.body);
    res.json(projet);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete un projet
exports.deleteProjet = async (req, res) => {
  try {
    const projet = await ProjetChantier.findByPk(req.params.id);
    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }
    await projet.destroy();
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create un nouveau matériau
exports.createMateriau = async (req, res) => {
  try {
    const materiau = await Materiau.create(req.body);
    res.status(201).json(materiau);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get tous les matériaux
exports.getAllMateriaux = async (req, res) => {
  try {
    const materiaux = await Materiau.findAll();
    res.json(materiaux);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update un matériau
exports.updateMateriau = async (req, res) => {
  try {
    const materiau = await Materiau.findByPk(req.params.id);
    if (!materiau) {
      return res.status(404).json({ message: 'Matériau non trouvé' });
    }
    await materiau.update(req.body);
    res.json(materiau);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Créer une nouvelle consommation
exports.createConsommation = async (req, res) => {
  try {
    const consommation = await ConsommationChantier.create(req.body);
    // Update material stock
    const materiau = await Materiau.findByPk(req.body.materiau_id);
    if (materiau) {
      materiau.stock -= req.body.quantite;
      await materiau.save();
    }
    res.status(201).json(consommation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get les consommations par projet
exports.getConsommationsByProjet = async (req, res) => {
  try {
    const consommations = await ConsommationChantier.findAll({
      where: { projet_id: req.params.projetId },
      include: [{
        model: Materiau,
        as: 'materiau'
      }]
    });
    res.json(consommations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Créer un nouvel outillage
exports.createOutillage = async (req, res) => {
  try {
    const outillage = await Outillage.create(req.body);
    res.status(201).json(outillage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllOutillages = async (req, res) => {
  try {
    const outillages = await Outillage.findAll();
    res.json(outillages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOutillage = async (req, res) => {
  try {
    const outillage = await Outillage.findByPk(req.params.id);
    if (!outillage) {
      return res.status(404).json({ message: 'Outillage non trouvé' });
    }
    await outillage.update(req.body);
    res.json(outillage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}; 