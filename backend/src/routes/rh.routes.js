const express = require('express');
const router = express.Router();
const rhController = require('../controllers/rh.controller');

// Employee Routes
router.post('/employes', rhController.createEmploye);
router.get('/employes', rhController.getAllEmployes);
router.get('/employes/:id', rhController.getEmployeById);
router.put('/employes/:id', rhController.updateEmploye);
router.delete('/employes/:id', rhController.deleteEmploye);

// Attendance Routes
router.get('/employes-with-pointages', rhController.getEmployesWithTodayPointage);
router.post('/pointages', rhController.createPointage);
router.get('/pointages', rhController.getAllPointages);
router.get('/pointages/:employeId', rhController.getPointagesByEmploye);
router.put('/pointages/:id', rhController.updatePointage);
router.get('/statistiques/presence', rhController.getPresenceStatistics);
router.get('/statistiques/presence/:date', rhController.getPresenceStatisticsByDate);


// Leave Routes
router.post('/conges', rhController.createConge);
router.get('/conges', rhController.getAllConges);
router.get('/conges/stats', rhController.getCongeStats);
router.get('/conges/:id', rhController.getCongeById);
router.delete('/conges/:id', rhController.deleteConge);
router.patch('/conges/:id/approve', rhController.approveConge);
router.patch('/conges/:id/reject', rhController.rejectConge);
router.get('/conges/:employeId', rhController.getCongesByEmploye);
router.put('/conges/:id', rhController.updateConge);

// Advance Routes
router.post('/avances', rhController.createAvance);
router.get('/avances/:employeId', rhController.getAvancesByEmploye);

// Payroll Routes
router.post('/bulletins', rhController.createBulletinPaie);
router.get('/bulletins/:employeId', rhController.getBulletinsByEmploye);
router.put('/bulletins/:id', rhController.updateBulletinPaie);

// HR Reports
router.get('/stats/:employeId', rhController.getEmployeStats);

module.exports = router; 