const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // Expected format: "Bearer <token>"
        const tokenParts = token.split(' ');
        if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') {
            // Allow for just the token as well for flexibility
            if (tokenParts.length === 1) {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
                req.user = decoded;
                return next();
            }
            return res.status(401).json({ message: 'Token format invalid' });
        }

        const decoded = jwt.verify(tokenParts[1], process.env.JWT_SECRET || 'secret_key');
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
