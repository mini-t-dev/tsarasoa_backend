const db = require("../models");

const Module = db.module;
// ✅ CREATE
exports.create = async (req, res) => {
  try {
    const { name, annee, mois, montant } = req.body;

    if (!name || !annee || !mois || !montant) {
      return res.status(400).json({ error: "Tous les champs sont requis." });
    }

    const modulecreate = await Module.create({ name, annee, mois, montant });
    return res.status(201).json(modulecreate);
  } catch (error) {
    console.error("Erreur create name:", error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ READ (tous ou filtrés)
exports.read = async (req, res) => {
  try {
    const { annee, mois, name } = req.query;
    const where = {};

    if (annee) where.annee = annee;
    if (mois) where.mois = mois;
    if (name) where.name = name;

    const modules = await Module.findAll({
      where,
      order: [
        ["annee", "DESC"],
        ["mois", "DESC"],
      ],
    });
    return res.status(200).json(modules);
  } catch (error) {
    console.error("Erreur read name:", error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ UPDATE
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { montant } = req.body;

    const module = await Module.findByPk(id);
    if (!module) return res.status(404).json({ error: "Module introuvable." });

    if (montant !== undefined) {
      module.montant = montant;
    }

    await module.save();
    return res.status(200).json(module);
  } catch (error) {
    console.error("Erreur update name:", error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ DELETE
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const module = await Module.findByPk(id);
    if (!module) return res.status(404).json({ error: "Module introuvable." });

    await module.destroy();
    return res.status(200).json({ message: "Module supprimé avec succès." });
  } catch (error) {
    console.error("Erreur delete module:", error);
    return res.status(500).json({ error: error.message });
  }
};
