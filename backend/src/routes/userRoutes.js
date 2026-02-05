const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/payment-methods', verifyToken(), userController.getPaymentMethods);
router.post('/payment-methods', verifyToken(), userController.addPaymentMethod);

router.get('/addresses', verifyToken(), userController.getAddresses);
router.post('/addresses', verifyToken(), userController.addAddress);

module.exports = router;
