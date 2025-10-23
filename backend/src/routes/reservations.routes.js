const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");
const reservationsController = require("../controllers/reservations.controller");

// Apply authentication middleware to all routes
// router.use(verifyToken);

// Get all reservations
router.get("/", reservationsController.findAll);

// Get reservations by date range
router.get("/by-date", reservationsController.findByDateRange);

// Get reservation by ID
router.get("/test/:id", reservationsController.findOne);

//reservation d'une chambre
router.get("/room/:chambreId", reservationsController.findByRoom);

// Create a new reservation
router.post("/", reservationsController.create);

router.post(
  "/reservations/activities",
  reservationsController.createActivityReservation
);

router.put(
  "/reservations/activities/:id",
  reservationsController.updateActivityReservation
);

// Update reservation
router.put("/:id", reservationsController.update);

// Cancel reservation
router.delete("/:id", reservationsController.delete);

// Supprimer définitivement une réservation annulée
router.delete("/permanent/:id", reservationsController.permanentDelete);

router.post("/confirm/:id", reservationsController.confirm);
router.post("/check-out/:id", reservationsController.checkOut);
router.post("/check-in/:id", reservationsController.checkin);

// Add service to reservation
router.post("/:id/services", reservationsController.addService);

// Get reservation dashboard overview
router.get("/dashboard", reservationsController.getDashboardOverview);

router.get("/monthly-stats", reservationsController.getMonthlyStats);

// Route pour obtenir toutes les statistiques
router.get("/statistics", reservationsController.getAllStatistics);

// Routes individuelles pour chaque type de statistique
router.get("/statistics/kpis", reservationsController.getKPIs);
router.get("/statistics/sources", reservationsController.getBookingSources);
router.get(
  "/statistics/performances",
  reservationsController.getTopPerformances
);

//route pour les activités
router.post("/activities", reservationsController.createActivite);
router.get("/activities", reservationsController.findAllActivite);
router.get("/activities/:id", reservationsController.findOneActivite);
router.put("/activities/:id", reservationsController.updateActivite);
router.delete("/activities/:id", reservationsController.deleteActivite);

module.exports = router;
