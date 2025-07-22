const db = require("../models");

// const { Budget } = require("../models");
const Budget = db.budget;
// ✅ CREATE
exports.create = async (req, res) => {
  try {
    const { module, annee, mois, montant } = req.body;

    if (!module || !annee || !mois || !montant) {
      return res.status(400).json({ error: "Tous les champs sont requis." });
    }

    const budget = await Budget.create({ module, annee, mois, montant });
    return res.status(201).json(budget);
  } catch (error) {
    console.error("Erreur create budget:", error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ READ (tous ou filtrés)
exports.read = async (req, res) => {
  try {
    const { annee, mois, module } = req.query;
    const where = {};

    if (annee) where.annee = annee;
    if (mois) where.mois = mois;
    if (module) where.module = module;

    const budgets = await Budget.findAll({
      where,
      order: [
        ["annee", "DESC"],
        ["mois", "DESC"],
      ],
    });
    return res.status(200).json(budgets);
  } catch (error) {
    console.error("Erreur read budget:", error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ UPDATE
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { montant } = req.body;

    const budget = await Budget.findByPk(id);
    if (!budget) return res.status(404).json({ error: "Budget introuvable." });

    if (montant !== undefined) {
      budget.montant = montant;
    }

    await budget.save();
    return res.status(200).json(budget);
  } catch (error) {
    console.error("Erreur update budget:", error);
    return res.status(500).json({ error: error.message });
  }
};

// ✅ DELETE
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findByPk(id);
    if (!budget) return res.status(404).json({ error: "Budget introuvable." });

    await budget.destroy();
    return res.status(200).json({ message: "Budget supprimé avec succès." });
  } catch (error) {
    console.error("Erreur delete budget:", error);
    return res.status(500).json({ error: error.message });
  }
};
