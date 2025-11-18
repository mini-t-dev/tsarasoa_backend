const express = require("express");
const router = express.Router();
// const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');
const chambresController = require("../controllers/chambres.controller");
// const upload = require("../config/multerConfig");

const { storage } = require("../config/cloudinaryConfig");
const multer = require("multer");
const upload = multer({ storage });

// Apply authentication middleware to all routes except GET routes for available information
// router.use('/available', (req, res, next) => next());
// router.use('/:id', (req, res, next) => {
//   if (req.method === 'GET') return next();
//   return verifyToken(req, res, next);
// });
// router.use('/', (req, res, next) => {
//   if (req.method === 'GET') return next();
//   return verifyToken(req, res, next);
// });

// Get all rooms
router.get("/", chambresController.findAll);

// Get available rooms for a date range
router.get("/available", chambresController.findAvailable);

// Get room by ID
router.get("/:id", chambresController.findOne);

//get chanmbre libre
router.post("/libre", chambresController.findChambresLibres);

// Admin protected routes
// Create a new room
router.post(
  "/",
  (req, res, next) => {
    console.log("Headers:", req.headers);
    console.log("Content-Type:", req.headers["content-type"]);
    next();
  },
  upload.single("image"),
  chambresController.create
);

// Update room
router.put("/:id", upload.single("image"), chambresController.update);
// Delete room
router.delete("/:id", chambresController.delete);

// Activer une saison globalement (toutes les chambres): body { saison: 'high' | 'low' }
router.post("/season/activate", async (req, res) => {
  try {
    const { saison } = req.body;
    if (!saison || !["high", "low"].includes(saison)) {
      return res.status(400).json({ message: "Paramètre 'saison' invalide" });
    }
    const db = require("../models");
    // Désactiver toutes
    await db.ChambreTarif.update({ actif: false }, { where: {} });
    // Activer la saison choisie
    const [affected] = await db.ChambreTarif.update(
      { actif: true },
      { where: { saison } }
    );
    return res
      .status(200)
      .json({ message: "Saison activée", saison, affected });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Erreur lors de l'activation de la saison" });
  }
});

module.exports = router;
