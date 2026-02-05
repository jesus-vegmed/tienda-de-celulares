const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brandController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', brandController.getAllBrands);
router.post('/', verifyToken(true), brandController.createBrand);

module.exports = router;
