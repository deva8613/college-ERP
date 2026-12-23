
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

const allowedOrigins = [
    'https://college-erp-uan8.netlify.app',
    'http://localhost:5173',
    ...(process.env.FRONTEND_URL || '')
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean)
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use((req, res, next) => {
    const origin = req.get('origin');
    const mutatingMethod = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);

    if (mutatingMethod && origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({ message: 'Requests from this origin are not allowed.' });
    }

    return next();
});

// ===============================
// MIDDLEWARE
// ===============================
app.use(express.json());

// ===============================
// HOME ROUTE
// ===============================
app.get('/', (req, res) => {
    res.status(200).send('College Management System API is Running');
});

// ===============================
// IMPORT ROUTES
// ===============================
const studentRoutes = require('./router/Student.routes');
const parentRoutes = require('./router/Parent.routes');
const staffRoutes = require('./router/Staff.routes');
const departmentRoutes = require('./router/Department.routes');
const authRoutes = require('./router/Auth.routes');
const dashboardRoutes = require('./router/Dashboard.routes');

// ===============================
// API ROUTES
// ===============================
app.use('/api/students', studentRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ===============================
// ERROR HANDLER
// ===============================
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal Server Error'
    });
});

// ===============================
// DATABASE CONFIGURATION
// ===============================
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
});

mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected');
});

// ===============================
// START SERVER
// ===============================
const startServer = async () => {
    try {
        if (!MONGO_URI) {
            throw new Error('Required environment variable MONGO_URI is not set');
        }
        if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32) {
            throw new Error('JWT_SECRET must be set to a random value of at least 32 bytes');
        }

        console.log('Connecting to MongoDB Atlas...');

        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 30000
        });

        console.log('MongoDB Atlas Connected Successfully');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server listening on 0.0.0.0:${PORT}`);
            console.log(`CORS allowed origins: ${allowedOrigins.join(', ')}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        if (error.name === 'MongooseServerSelectionError') {
            console.error('Check the MongoDB Atlas IP access list, database user, and MONGO_URI.');
        }
        process.exit(1);
    }
};

startServer();
