const db = require("../models");
const Commentaire = db.commentaire;

exports.create = async (req, res) => {
  try {
    const newCommentaire = await Commentaire.create(req.body);
    res.status(201).json(newCommentaire);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la création du commentaire",
    });
  }
};

exports.findAll = async (req, res) => {
  try {
    const commentaires = await Commentaire.findAll();

    res.status(200).json(commentaires);
  } catch (error) {
    res.status(500).json({
      message:
        error.message ||
        "Une erreur est survenue lors de la récupération des commentaires",
    });
  }
};
