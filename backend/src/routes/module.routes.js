const express = require("express");
const router = express.Router();
const modulecontroller = require("../controllers/module.controller");

router.post("/create", modulecontroller.create);
router.get("/get", modulecontroller.read);
router.post("/update/:id", modulecontroller.update);
router.post("/delete/:id", modulecontroller.delete);

module.exports = router;
