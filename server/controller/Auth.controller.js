const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../schema/User');

const COOKIE_NAME = 'college_erp_token';
const REMEMBER_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function cookieOptions(rememberMe = false) {
    const production = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER_EXTERNAL_URL);
    return {
        httpOnly: true,
        secure: production,
        sameSite: production ? 'none' : 'lax',
        path: '/',
        ...(rememberMe ? { maxAge: REMEMBER_MAX_AGE } : {})
    };
}

function publicUser(user) {
    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt
    };
}

function issueSession(res, user, rememberMe = false) {
    const token = jwt.sign(
        { sub: user._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: rememberMe ? '7d' : '12h' }
    );
    res.cookie(COOKIE_NAME, token, cookieOptions(rememberMe));
}

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function validPhone(phone) {
    return /^[0-9+().\-\s]{7,20}$/.test(phone);
}

function validPassword(password) {
    return password.length >= 8 && Buffer.byteLength(password, 'utf8') <= 72;
}

const register = async (req, res, next) => {
    try {
        const { fullName, email, phone, password, confirmPassword, role } = req.body;
        const normalizedName = typeof fullName === 'string' ? fullName.trim() : '';
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const normalizedPhone = typeof phone === 'string' ? phone.trim() : '';

        if (!normalizedName || normalizedName.length > 100) {
            return res.status(400).json({ message: 'Enter your full name (up to 100 characters).' });
        }
        if (!validEmail(normalizedEmail)) {
            return res.status(400).json({ message: 'Enter a valid email address.' });
        }
        if (!validPhone(normalizedPhone)) {
            return res.status(400).json({ message: 'Enter a valid phone number.' });
        }
        if (typeof password !== 'string' || !validPassword(password)) {
            return res.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 UTF-8 bytes.' });
        }
        if (confirmPassword !== password) {
            return res.status(400).json({ message: 'Passwords do not match.' });
        }
        if (role !== undefined && role !== 'staff') {
            return res.status(403).json({ message: 'Public registration is limited to Staff accounts.' });
        }

        const existingUser = await User.findOne({ email: normalizedEmail }).select('_id');
        if (existingUser) {
            return res.status(409).json({ message: 'An account with this email already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({
            fullName: normalizedName,
            email: normalizedEmail,
            phone: normalizedPhone,
            passwordHash,
            role: 'staff'
        });

        issueSession(res, user);
        return res.status(201).json({
            message: 'Registration successful.',
            user: publicUser(user)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists.' });
        }
        return next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password, rememberMe } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedEmail || typeof password !== 'string') {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
        const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatches) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        issueSession(res, user, rememberMe === true);
        return res.status(200).json({
            message: 'Login successful.',
            user: publicUser(user)
        });
    } catch (error) {
        return next(error);
    }
};

const currentUser = (req, res) => {
    res.status(200).json({ user: publicUser(req.user) });
};

const logout = (req, res) => {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    res.status(200).json({ message: 'Logged out successfully.' });
};

module.exports = { register, login, currentUser, logout, COOKIE_NAME, cookieOptions };
