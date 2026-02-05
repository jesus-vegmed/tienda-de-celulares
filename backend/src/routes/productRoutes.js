const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

// Admin routes (with image upload)
router.post('/', verifyToken(true), upload.single('image'), productController.createProduct);
router.put('/:id', verifyToken(true), upload.single('image'), productController.updateProduct);
router.delete('/:id', verifyToken(true), productController.deleteProduct);

// Review routes
router.get('/:id/reviews', reviewController.getProductReviews);
router.post('/:id/reviews', verifyToken(), upload.single('image'), reviewController.createReview);

module.exports = router;
