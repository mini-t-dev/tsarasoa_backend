const express = require("express");
const router = express.Router();
const BackupController = require("../controllers/backup.controller");

router.get("/all", BackupController.All);

module.exports = router;