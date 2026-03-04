const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ error: 'Token no proporcionado' });
        }
        const token = authHeader.split(' ')[1];
        const datos = jwt.verify(token, process.env.JWT_SECRET);
        
        next();
    } catch (error) {
        return res.status(401).json({ error: error.message })
    }
}

module.exports = { verificarToken };