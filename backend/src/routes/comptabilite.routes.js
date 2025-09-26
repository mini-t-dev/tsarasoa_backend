const express = require('express');
const router = express.Router();
const comptabiliteController = require('../controllers/comptabilite.controller');

// Invoice Routes
router.post('/factures', comptabiliteController.createFacture);
router.get('/factures', comptabiliteController.getAllFactures);
router.get('/factures/:id', comptabiliteController.getFactureById);
router.put('/factures/:id', comptabiliteController.updateFacture);

// Transaction Routes
router.post('/transactions', comptabiliteController.createTransaction);
router.get('/transactions', comptabiliteController.getAllTransactions);

// Accounting Journal Routes
router.get('/journal', comptabiliteController.getJournalComptable);
router.get('/journal/:date', comptabiliteController.getJournalByDate);

// Financial Reports
router.get('/recettes', comptabiliteController.getRecettes);
router.get('/depenses', comptabiliteController.getDepenses);
router.get('/balance', comptabiliteController.getBalance);
router.get('/stats', comptabiliteController.getStats);

module.exports = router; 