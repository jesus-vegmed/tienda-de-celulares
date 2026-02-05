const db = require('../config/db');

// --- Payment Methods (Wallet) ---
const getPaymentMethods = async (req, res) => {
    try {
        const methods = await db.query('SELECT * FROM user_payment_methods WHERE user_id = ?', [req.user.id]);
        res.json(methods);
    } catch (err) {
        console.error('getPaymentMethods error:', err);
        res.status(500).json({ message: 'Error al obtener métodos de pago.' });
    }
};

const addPaymentMethod = async (req, res) => {
    const { card_type, last_four, expiry, is_default } = req.body;
    try {
        if (is_default) {
            await db.query('UPDATE user_payment_methods SET is_default = FALSE WHERE user_id = ?', [req.user.id]);
        }
        await db.query(
            'INSERT INTO user_payment_methods (user_id, card_type, last_four, expiry, is_default) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, card_type || 'Visa', last_four, expiry, is_default ? 1 : 0]
        );
        res.status(201).json({ message: 'Tarjeta añadida exitosamente.' });
    } catch (err) {
        console.error('addPaymentMethod error:', err);
        res.status(500).json({ message: 'Error al añadir tarjeta.' });
    }
};

// --- Addresses (Directory) ---
const getAddresses = async (req, res) => {
    try {
        const addresses = await db.query('SELECT * FROM user_addresses WHERE user_id = ?', [req.user.id]);
        res.json(addresses);
    } catch (err) {
        console.error('getAddresses error:', err);
        res.status(500).json({ message: 'Error al obtener direcciones.' });
    }
};

const addAddress = async (req, res) => {
    const { full_name, address_line1, city, state, zip_code, country, is_default } = req.body;
    try {
        if (is_default) {
            await db.query('UPDATE user_addresses SET is_default = FALSE WHERE user_id = ?', [req.user.id]);
        }
        await db.query(
            'INSERT INTO user_addresses (user_id, full_name, address_line1, city, state, zip_code, country, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, full_name, address_line1, city, state, zip_code, country || 'Mexico', is_default ? 1 : 0]
        );
        res.status(201).json({ message: 'Dirección añadida exitosamente.' });
    } catch (err) {
        console.error('addAddress error:', err);
        res.status(500).json({ message: 'Error al añadir dirección.' });
    }
};

module.exports = {
    getPaymentMethods,
    addPaymentMethod,
    getAddresses,
    addAddress
};
