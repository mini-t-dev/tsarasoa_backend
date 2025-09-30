const express = require("express");
const router = express.Router();
// const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');
const chambresController = require("../controllers/chambres.controller");
const upload = require("../config/multerConfig");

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

module.exports = router;
