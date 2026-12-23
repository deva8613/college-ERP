const jwt = require('jsonwebtoken');
const User = require('../schema/User');
const { COOKIE_NAME, cookieOptions } = require('../controller/Auth.controller');

const requireAuthentication = async (req, res, next) => {
    const cookieHeader = req.headers.cookie || '';
    const tokenEntry = cookieHeader
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${COOKIE_NAME}=`));

    if (!tokenEntry) {
        return res.status(401).json({ message: 'Authentication required.' });
    }

    try {
        const token = decodeURIComponent(tokenEntry.slice(COOKIE_NAME.length + 1));
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(payload.sub).select('_id fullName email phone role createdAt');

        if (!user) {
            res.clearCookie(COOKIE_NAME, cookieOptions());
            return res.status(401).json({ message: 'Authentication required.' });
        }

        req.user = user;
        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' || error.name === 'URIError') {
            res.clearCookie(COOKIE_NAME, cookieOptions());
            return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
        }
        return next(error);
    }
};

const requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'You do not have permission to access this resource.' });
    }
    return next();
};

module.exports = { requireAuthentication, requireRole };
