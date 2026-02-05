const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/validate', couponController.validateCoupon);
router.get('/', verifyToken(true), couponController.getAllCoupons);
router.post('/', verifyToken(true), couponController.createCoupon);
router.delete('/:id', verifyToken(true), couponController.deleteCoupon);

module.exports = router;
