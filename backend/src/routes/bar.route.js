const express = require("express");
const router = express.Router();
const BarStockController = require("../controllers/bar.controller");
const BarSupplyPlanController = require("../controllers/bar-supply.controller");
const BarSupplyRequestController = require("../controllers/bar-request.controller");

// Bar Stock Routes
router.post("/product", BarStockController.create);
router.get("/products", BarStockController.findAll);
router.get("product/:id", BarStockController.findOne);
router.put("/product/:id", BarStockController.update);
router.delete("/product/:id", BarStockController.delete);
router.put("/:id/stock", BarStockController.updateStock);
router.get("/category/:categorie", BarStockController.findByCategory);
router.get("/alertes", BarStockController.getAlertes);

router.post("/stock/movements", BarStockController.createMovement);
router.get("/stock/movements", BarStockController.findAllMouvement);

router.post("/supply-plans", BarSupplyPlanController.create);
router.get("/supply-plans", BarSupplyPlanController.findAll);
router.get("/supply-plans/:id", BarSupplyPlanController.findOne);
router.put("/supply-plans/:id", BarSupplyPlanController.update);
router.delete("/supply-plans/:id", BarSupplyPlanController.delete);
router.put("/supply-plans/:id/validate", BarSupplyPlanController.validate);

router.post("/supply-requests", BarSupplyRequestController.create);
router.get("/supply-requests", BarSupplyRequestController.findAll);
router.get("/supply-requests/:id", BarSupplyRequestController.findOne);
router.put(
  "/supply-requests/:id/validate",
  BarSupplyRequestController.updateStatus
);
router.put("/supply-requests/:id", BarSupplyRequestController.update);
router.delete("/supply-requests/:id", BarSupplyRequestController.delete);

router.get("/overview", BarStockController.getBarStockOverview);

module.exports = router;
