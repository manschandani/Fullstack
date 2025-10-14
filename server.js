const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const bodyParser = require('body-parser');

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent";

// --- Middleware ---
app.use(bodyParser.json());
// Enable CORS for development
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*'); 
    res.header('Access-Control-Allow-Methods', 'GET,POST');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

// Set the directory for static assets (HTML, JS, CSS, images)
app.use(express.static(path.join(__dirname, 'public'))); 

// --- API Proxy Route ---
app.post('/api/gemini-proxy', async (req, res) => {
    if (!API_KEY) {
        return res.status(500).json({ error: "Server error: GEMINI_API_KEY not configured." });
    }

    try {
        // CRITICAL FIX: The GEMINI_API_URL is now clean (no markdown links)
        const geminiResponse = await fetch(`${GEMINI_API_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        // Forward Google's response status and JSON body back to the client
        const data = await geminiResponse.json();
        res.status(geminiResponse.status).json(data);

    } catch (error) {
        // Log the error for server-side debugging
        console.error('Gemini API Proxy Error:', error);
        res.status(500).json({ error: "Failed to communicate with the Gemini API.", details: error.message });
    }
});


// --- HTML Routes (MPA structure) ---

// Root route serves the main home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route for the dedicated results page
app.get('/results', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'results.html'));
});

// Route for the featured page
app.get('/featured', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'featured.html'));
});

// Route for the about page
app.get('/about', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'about.html'));
});


// --- Server Start ---
app.listen(PORT, () => {
    console.log(`Proxy server running on http://localhost:${PORT}`);
});
