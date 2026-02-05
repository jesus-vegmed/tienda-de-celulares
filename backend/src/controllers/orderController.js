const db = require('../config/db');

/**
 * Creates a new order and processes a simulated payment.
 */
const createOrder = async (req, res) => {
    const { items, total, paymentMethod, couponCode, addressId, cardLastFour } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'El carrito esta vacio.' });
    }

    try {
        // Start "Transaction" simulation (manual since we're using a simple pool)
        // Check stock and calculate total again (security)

        // Payment Simulation logic
        const paymentSuccess = Math.random() > 0.1; // 90% success rate simulation

        if (!paymentSuccess) {
            return res.status(400).json({ message: 'Pago rechazado por el banco simulado.' });
        }

        // Insert Order
        const orderRes = await db.query(
            'INSERT INTO orders (user_id, total, status, payment_method, card_last_four, address_id) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, total, 'completed', paymentMethod, cardLastFour || null, addressId || null]
        );
        const orderId = orderRes.insertId;

        // Insert Order Items
        for (const item of items) {
            await db.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
                [orderId, item.id, item.quantity, item.price]
            );
            // Update Stock
            await db.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.id]);
        }

        res.status(201).json({ message: 'Pedido realizado con exito.', orderId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al procesar el pedido.' });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
        res.json(orders);
    } catch (err) {
        console.error('getMyOrders error:', err);
        res.status(500).json({ message: 'Error al obtener pedidos.' });
    }
};

const getAllOrders = async (req, res) => {
    try {
        const orders = await db.query(`
            SELECT o.*, u.email as user_email, u.username 
            FROM orders o 
            JOIN users u ON o.user_id = u.id 
            ORDER BY o.created_at DESC
        `);
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener todos los pedidos.' });
    }
};

const updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Estado del pedido actualizado.' });
    } catch (err) {
        res.status(500).json({ message: 'Error al actualizar el pedido.' });
    }
};

const getOrderDetails = async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Get Order Basic Info & User & Address
        const orderRes = await db.query(`
            SELECT o.*, 
                   u.username, u.email as user_email,
                   a.full_name as shipping_name, a.address_line1, a.city, a.state, a.zip_code, a.country,
                   pm.card_type, pm.last_four as wallet_last_four
            FROM orders o
            JOIN users u ON o.user_id = u.id
            LEFT JOIN user_addresses a ON o.address_id = a.id
            LEFT JOIN user_payment_methods pm ON o.card_last_four = pm.last_four AND o.user_id = pm.user_id -- Heuristic link
            WHERE o.id = ?
        `, [id]);

        if (orderRes.length === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado.' });
        }
        const order = orderRes[0];

        // 2. Get Order Items
        const items = await db.query(`
            SELECT oi.*, p.name as product_name, p.image_url
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [id]);

        res.json({ ...order, items });
    } catch (err) {
        console.error('getOrderDetails error:', err);
        res.status(500).json({ message: 'Error al obtener detalles del pedido.' });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getAllOrders,
    getOrderDetails,
    updateOrderStatus
};
