
require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// ===============================
// CORS CONFIGURATION
// ===============================
app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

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

// ===============================
// API ROUTES
// ===============================
app.use('/api/students', studentRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/departments', departmentRoutes);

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

// ===============================
// START SERVER
// ===============================
const startServer = async () => {
    try {
        if (!MONGO_URI) {
            throw new Error('MONGO_URI is missing in .env file');
        }

        console.log('Connecting to MongoDB Atlas...');

        await mongoose.connect(MONGO_URI, {
            family: 4,
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log('MongoDB Atlas Connected Successfully');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
            console.log('CORS enabled for http://localhost:5173');
        });

    } catch (error) {
        console.error('MongoDB / Server Startup Error:', error.message);
        process.exit(1);
    }
};

startServer();
