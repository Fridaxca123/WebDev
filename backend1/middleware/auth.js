//imports library
const jwt = require('jsonwebtoken');
//next: passes control to the next middleware or route handler.
const authenticate = (req, res, next) => {
    //Extracting the JWT from the request
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    //Checking if the token exists
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    //Verifying the JWT
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

const requireClient = (req, res, next) => {
    if (req.user?.role !== 'client') {
        return res.status(403).json({ error: 'Client access required' });
    }
    next();
};
module.exports = { authenticate, requireAdmin, requireClient };