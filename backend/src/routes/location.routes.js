const express = require("express");
const router = express.Router();
const locationController = require("../controllers/location.controller");
const { authJwt } = require("../middlewares");

router.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, Content-Type, Accept"
  );
  next();
});

// Créer un nouvel emplacement
router.post(
  "/",
  [authJwt.verifyToken, authJwt.isAdmin],
  locationController.createLocation
);

// Obtenir tous les emplacements
router.get("/", [authJwt.verifyToken], locationController.getAllLocations);

// Mettre à jour un emplacement
router.put(
  "/:id",
  [authJwt.verifyToken, authJwt.isAdmin],
  locationController.updateLocation
);

// Supprimer un emplacement
router.delete(
  "/:id",
  [authJwt.verifyToken, authJwt.isAdmin],
  locationController.deleteLocation
);

// Assigner des clients à un emplacement
router.post(
  "/:id/guests",
  [authJwt.verifyToken],
  locationController.assignGuests
);

module.exports = router;