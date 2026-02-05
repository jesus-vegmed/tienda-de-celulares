const db = require('../config/db');

/**
 * Creates a review for a product.
 * Requires authentication and that the user has purchased the product.
 */
const createReview = async (req, res) => {
    const productId = req.params.id;
    const userId = req.user.id;
    const { rating, comment } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    try {
        // 1. Check if user already reviewed this product
        const existingReview = await db.query(
            'SELECT id FROM product_reviews WHERE product_id = ? AND user_id = ?',
            [productId, userId]
        );
        if (existingReview.length > 0) {
            return res.status(400).json({ message: 'Ya has dejado una reseña para este producto.' });
        }

        // 2. Verify Purchase (Only allow reviews if the user bought the product)
        const purchase = await db.query(
            `SELECT oi.id 
             FROM order_items oi
             JOIN orders o ON oi.order_id = o.id
             WHERE o.user_id = ? AND oi.product_id = ? AND o.status = 'completed'`,
            [userId, productId]
        );

        if (purchase.length === 0) {
            return res.status(403).json({ message: 'Solo los compradores verificados pueden dejar reseñas.' });
        }

        // 3. Insert Review
        await db.query(
            'INSERT INTO product_reviews (product_id, user_id, rating, comment, image_url) VALUES (?, ?, ?, ?, ?)',
            [productId, userId, rating, comment, imageUrl]
        );

        res.status(201).json({ message: 'Reseña publicada con éxito.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al publicar la reseña.' });
    }
};

/**
 * Gets all reviews for a specific product.
 */
const getProductReviews = async (req, res) => {
    const productId = req.params.id;
    try {
        const reviews = await db.query(
            `SELECT pr.*, u.username 
             FROM product_reviews pr
             JOIN users u ON pr.user_id = u.id
             WHERE pr.product_id = ? 
             ORDER BY pr.created_at DESC`,
            [productId]
        );
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener reseñas.' });
    }
};

module.exports = {
    createReview,
    getProductReviews
};
