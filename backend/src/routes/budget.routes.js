const express = require("express");
const router = express.Router();
const budgetController = require("../controllers/budget.controller");

router.post("/create", budgetController.create);
router.get("/get", budgetController.read);
router.post("/update/:id", budgetController.update);
router.post("/delete/:id", budgetController.delete);

module.exports = router;
