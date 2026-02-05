const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT and check for admin role if required.
 * @param {boolean} adminOnly - If true, only admins are allowed.
 */
const verifyToken = (adminOnly = false) => {
    return (req, res, next) => {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: 'Acceso denegado. No se proporciono token.' });
        }

        try {
            console.log('Verifying token:', token.substring(0, 20) + '...');
            console.log('Using JWT_SECRET:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');
            const verified = jwt.verify(token, process.env.JWT_SECRET);
            console.log('Token verified successfully for user:', verified.id, verified.username);
            req.user = verified;

            if (adminOnly && req.user.role !== 'admin') {
                console.log('Access denied: User is not admin');
                return res.status(403).json({ message: 'Acceso denegado. Se requiere ser administrador.' });
            }

            next();
        } catch (err) {
            console.error('Token verification failed:', err.message);
            console.error('Token was:', token.substring(0, 30) + '...');

            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Sesión expirada. Por favor inicia sesión nuevamente.', code: 'TOKEN_EXPIRED' });
            }

            res.status(401).json({ message: 'Token inválido o expirado.', code: 'INVALID_TOKEN' });
        }
    };
};

module.exports = {
    verifyToken
};
