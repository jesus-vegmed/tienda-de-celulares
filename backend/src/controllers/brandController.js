const db = require('../config/db');

const getAllBrands = async (req, res) => {
    try {
        const brands = await db.query('SELECT * FROM brands ORDER BY name ASC');
        res.json(brands);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener marcas.' });
    }
};

const createBrand = async (req, res) => {
    const { name } = req.body;
    try {
        await db.query('INSERT INTO brands (name) VALUES (?)', [name]);
        res.status(201).json({ message: 'Marca creada exitosamente.' });
    } catch (err) {
        res.status(500).json({ message: 'Error al crear la marca.' });
    }
};

module.exports = {
    getAllBrands,
    createBrand
};
