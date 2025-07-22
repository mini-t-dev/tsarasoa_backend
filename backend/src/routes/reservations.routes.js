const express = require("express");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/auth.middleware");
const reservationsController = require("../controllers/reservations.controller");

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get all reservations
router.get("/", reservationsController.findAll);

// Get reservations by date range
router.get("/by-date", reservationsController.findByDateRange);

// Get reservation by ID
router.get("/:id", reservationsController.findOne);

// Create a new reservation
router.post("/", reservationsController.create);

// Update reservation
router.put("/:id", reservationsController.update);

// Cancel reservation
router.delete("/:id", reservationsController.delete);

// Add service to reservation
router.post("/:id/services", reservationsController.addService);
router.get("/get-ten-reservation", reservationsController.recentReservation);
module.exports = router;
