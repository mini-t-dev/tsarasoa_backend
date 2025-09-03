const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/transaction.controller");

router.get("/all-transaction", transactionController.getAllTransactions);
router.post("/delete-transaction", transactionController.deleteTransaction);
router.post(
  "/update-transaction/:idtransaction",
  transactionController.updateTransaction
);
router.post("/new-transaction", transactionController.newTransaction);

router.get("/get-full-compta", transactionController.getTransactionStats);
router.get("/get-compta-full", transactionController.getTransactionReport);
router.get("/get-ten-compta", transactionController.getTenLastTransactions);

router.get(
  "/get-caisses-dashboard",
  transactionController.getDashboardStatsFromCaisse
);
router.get("/get-ten-reservation", transactionController.getTenLastReservation);
module.exports = router;
