const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JAVA_BACKEND_URL = process.env.JAVA_BACKEND_URL || 'http://localhost:8080';
const JAVA_API_PREFIX = '/api/v1';

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'Course Selection Middleware Server'
    });
});

app.post('/api/signup', async (req, res) => {
    try {
        console.log('Forwarding signup request to Java backend...');
        console.log('Request body:', req.body);

        const response = await axios.post(`${JAVA_BACKEND_URL}${JAVA_API_PREFIX}/signup`, req.body);

        console.log('Received response from Java backend:', response.status);
        res.status(201).json(response.data);
    } catch (error) {
        console.error('Error forwarding signup request to Java backend:', error.message);
        
        if(error.response){
            res.status(error.response.status).json({
                error: 'Backend error',
                message: error.response.data?.error || error.message
            });
        } else if(error.request){
            res.status(503).json({
                error: 'Backend service unavailable',
                message: 'Unable to connect to Java backend service'
        });
        } else {
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            });
        }
    }
});

//user login
app.post('/api/login', async (req, res) => {
    try {
        console.log('Forwarding POST /login request to Java backend...');
        console.log('Request body:', req.body);

        const response = await axios.post(`${JAVA_BACKEND_URL}${JAVA_API_PREFIX}/login`, req.body);

        console.log('Recieved response from Java backend:', response.status);
        res.json(response.data);
    } catch (error) {
        console.error('Error forwarding login request to Java backend:', error.message);

        if(error.response){
            res.status(error.response.status).json({
                error: 'Backend service error',
                message: error.response.data?.error || error.message
            });
        } else if(error.request){
            res.status(503).json({
                error: 'Backend service unavailable',
                message: 'Unable to connect to Java backend service'
            });
        } else {
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            })
        }
    }
});

//