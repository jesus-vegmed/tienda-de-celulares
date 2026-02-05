const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/', verifyToken(), orderController.createOrder);
router.get('/my-orders', verifyToken(), orderController.getMyOrders);

// Admin routes
router.get('/', verifyToken(true), orderController.getAllOrders);
router.get('/:id', verifyToken(true), orderController.getOrderDetails); // Admin only for now, or check ownership
router.put('/:id/status', verifyToken(true), orderController.updateOrderStatus);

module.exports = router;
