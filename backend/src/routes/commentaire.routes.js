const express = require("express");
const router = express.Router();
const CommentaireController = require("../controllers/commentaire.controlleur");

router.post("/", CommentaireController.create);
router.get("/", CommentaireController.findAll);

module.exports = router;
