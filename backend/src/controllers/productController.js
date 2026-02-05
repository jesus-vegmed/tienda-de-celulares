const db = require('../config/db');

// Get all products with filters (Extended with Brands)
const getProducts = async (req, res) => {
    const { search, category, brand, minPrice, maxPrice, liquidation } = req.query;

    let sql = 'SELECT p.*, b.name as brand_name FROM products p LEFT JOIN brands b ON p.brand_id = b.id WHERE 1=1';
    let params = [];

    if (search) {
        sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
        sql += ' AND p.category_id = ?';
        params.push(category);
    }

    if (brand) {
        sql += ' AND p.brand_id = ?';
        params.push(brand);
    }

    if (minPrice) {
        sql += ' AND p.price >= ?';
        params.push(minPrice);
    }

    if (maxPrice) {
        sql += ' AND p.price <= ?';
        params.push(maxPrice);
    }

    if (liquidation === 'true') {
        sql += ' AND p.is_liquidation = 1';
    }

    if (req.query.sort === 'price-low') {
        sql += ' ORDER BY p.price ASC';
    } else if (req.query.sort === 'price-high') {
        sql += ' ORDER BY p.price DESC';
    } else {
        sql += ' ORDER BY p.created_at DESC';
    }

    try {
        const products = await db.query(sql, params);
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener productos.' });
    }
};

const getProductById = async (req, res) => {
    try {
        const productRes = await db.query('SELECT p.*, b.name as brand_name FROM products p LEFT JOIN brands b ON p.brand_id = b.id WHERE p.id = ?', [req.params.id]);
        if (productRes.length === 0) return res.status(404).json({ message: 'Producto no encontrado.' });

        const variants = await db.query('SELECT * FROM product_variants WHERE product_id = ?', [req.params.id]);

        res.json({
            ...productRes[0],
            variants: variants
        });
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener el producto.' });
    }
};

// Admin: Create product with image and variants
const createProduct = async (req, res) => {
    const {
        name, description, price, stock, category_id, brand_id, is_liquidation, discount_percentage, variants,
        screen, cpu, camera_main, camera_front, battery, os, connectivity, security, extras
    } = req.body;

    // Handle uploaded image URL if exists
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;

    try {
        const isLiq = (is_liquidation === '1' || is_liquidation === 1 || is_liquidation === true) ? 1 : 0;
        const result = await db.query(
            `INSERT INTO products (
                name, description, price, stock, category_id, brand_id, image_url, is_liquidation, discount_percentage,
                screen, cpu, camera_main, camera_front, battery, os, connectivity, security, extras
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name, description, price, stock, category_id, brand_id, image_url, isLiq, discount_percentage || 0,
                screen, cpu, camera_main, camera_front, battery, os, connectivity, security, extras
            ]
        );
        const productId = result.insertId.toString();

        // Insert variants if provided
        if (variants) {
            let parsedVariants = variants;
            if (typeof variants === 'string') {
                try { parsedVariants = JSON.parse(variants); } catch (e) { console.error('Error parsing variants:', e); }
            }

            if (Array.isArray(parsedVariants)) {
                for (const v of parsedVariants) {
                    await db.query(
                        'INSERT INTO product_variants (product_id, ram, storage, color_name, color_hex, additional_price, stock) VALUES (?, ?, ?, ?, ?, ?, ?)',
                        [productId, v.ram, v.storage, v.color_name, v.color_hex, v.additional_price || 0, v.stock || 0]
                    );
                }
            }
        }

        res.status(201).json({ message: 'Producto creado exitosamente.', id: productId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al crear el producto.' });
    }
};

const updateProduct = async (req, res) => {
    const {
        name, description, price, stock, category_id, brand_id, is_liquidation, discount_percentage, variants,
        screen, cpu, camera_main, camera_front, battery, os, connectivity, security, extras
    } = req.body;
    let image_url = req.body.image_url;
    if (req.file) image_url = `/uploads/${req.file.filename}`;

    try {
        const isLiq = (is_liquidation === '1' || is_liquidation === 1 || is_liquidation === true) ? 1 : 0;
        await db.query(
            `UPDATE products SET 
                name = ?, description = ?, price = ?, stock = ?, category_id = ?, brand_id = ?, image_url = ?, is_liquidation = ?, discount_percentage = ?,
                screen = ?, cpu = ?, camera_main = ?, camera_front = ?, battery = ?, os = ?, connectivity = ?, security = ?, extras = ?
             WHERE id = ?`,
            [
                name, description, price, stock, category_id, brand_id, image_url, isLiq, discount_percentage || 0,
                screen, cpu, camera_main, camera_front, battery, os, connectivity, security, extras, req.params.id
            ]
        );

        // Simple sync for variants: delete all and re-add (for simplicity in this demo)
        if (variants) {
            let parsedVariants = variants;
            if (typeof variants === 'string') {
                try { parsedVariants = JSON.parse(variants); } catch (e) { console.error('Error parsing variants:', e); }
            }

            if (Array.isArray(parsedVariants)) {
                await db.query('DELETE FROM product_variants WHERE product_id = ?', [req.params.id]);
                for (const v of parsedVariants) {
                    await db.query(
                        'INSERT INTO product_variants (product_id, ram, storage, color_name, color_hex, additional_price, stock) VALUES (?, ?, ?, ?, ?, ?, ?)',
                        [req.params.id, v.ram, v.storage, v.color_name, v.color_hex, v.additional_price || 0, v.stock || 0]
                    );
                }
            }
        }

        res.json({ message: 'Producto actualizado exitosamente.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al actualizar el producto.' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ message: 'Producto eliminado exitosamente.' });
    } catch (err) {
        res.status(500).json({ message: 'Error al eliminar el producto.' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
