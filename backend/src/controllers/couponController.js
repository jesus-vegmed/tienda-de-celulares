const db = require('../config/db');

const validateCoupon = async (req, res) => {
    const { code, cartItems, cartTotal } = req.body;
    try {
        const coupons = await db.query(
            'SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (valid_until >= CURDATE() OR valid_until IS NULL)',
            [code]
        );

        if (coupons.length === 0) {
            return res.status(404).json({ message: 'Cupón inválido o expirado.' });
        }

        const coupon = coupons[0];

        // 1. Min Price Check
        if (coupon.min_price && cartTotal < coupon.min_price) {
            return res.status(400).json({
                message: `Este cupón requiere una compra mínima de $${coupon.min_price}.`
            });
        }

        // 2. Max Price Check
        if (coupon.max_price && cartTotal > coupon.max_price) {
            return res.status(400).json({
                message: `Este cupón solo es válido para compras de hasta $${coupon.max_price}.`
            });
        }

        // 3. Limit Type Check (Personalization)
        if (coupon.limit_type === 'product' && coupon.limit_id) {
            const hasProduct = cartItems.some(item => item.id == coupon.limit_id);
            if (!hasProduct) {
                return res.status(400).json({ message: 'Este cupón solo es válido para un producto específico.' });
            }
        }

        if (coupon.limit_type === 'brand' && coupon.limit_id) {
            const hasBrand = cartItems.some(item => item.brand_id == coupon.limit_id);
            if (!hasBrand) {
                return res.status(400).json({ message: 'Este cupón solo es válido para productos de una marca específica.' });
            }
        }

        if (coupon.limit_type === 'category' && coupon.limit_id) {
            const hasCategory = cartItems.some(item => item.category_id == coupon.limit_id);
            if (!hasCategory) {
                return res.status(400).json({ message: 'Este cupón solo es válido para productos de una categoría específica.' });
            }
        }

        res.json(coupon);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al validar el cupón.' });
    }
};

const getAllCoupons = async (req, res) => {
    try {
        const coupons = await db.query('SELECT * FROM coupons ORDER BY created_at DESC');
        res.json(coupons);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener cupones.' });
    }
};

const createCoupon = async (req, res) => {
    const { code, discount_percentage, valid_until, limit_type, limit_id, min_price, max_price } = req.body;
    try {
        // Convert empty strings to null for optional fields
        const validUntil = valid_until || null;
        const limitType = limit_type || null;
        const limitId = limit_id || null;
        const minPrice = min_price || null;
        const maxPrice = max_price || null;

        await db.query(
            'INSERT INTO coupons (code, discount_percentage, valid_until, limit_type, limit_id, min_price, max_price) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [code, discount_percentage, validUntil, limitType, limitId, minPrice, maxPrice]
        );
        res.status(201).json({ message: 'Cupón creado exitosamente.' });
    } catch (err) {
        console.error('Error creating coupon:', err);
        if (err.code === 'ER_TRUNCATED_WRONG_VALUE' || err.code === 'ER_WARN_DATA_TRUNCATED') {
            return res.status(400).json({ message: 'Formato de fecha u otro dato inválido.' });
        }
        res.status(500).json({ message: 'Error al crear el cupón.' });
    }
};

const deleteCoupon = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM coupons WHERE id = ?', [id]);
        res.json({ message: 'Cupón eliminado.' });
    } catch (err) {
        res.status(500).json({ message: 'Error al eliminar el cupón.' });
    }
};

module.exports = {
    validateCoupon,
    getAllCoupons,
    createCoupon,
    deleteCoupon
};
