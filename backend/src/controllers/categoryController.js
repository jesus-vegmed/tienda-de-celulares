const db = require('../config/db');

/**
 * Gets all product categories.
 */
const getAllCategories = async (req, res) => {
    try {
        const categories = await db.query('SELECT * FROM categories ORDER BY name ASC');
        res.json(categories);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener categorías.' });
    }
};

module.exports = {
    getAllCategories
};
