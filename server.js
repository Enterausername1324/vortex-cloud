const express = require('express');
const cors = require('cors');
const fs = require('fs'); // To save data to a real file
const app = express();
const PORT = 3000;

// 1. MIDDLEWARE
// Allows your GitHub website to send data to this local server
app.use(cors()); 
// Allows the server to understand JSON data sent from the game
app.use(express.json()); 

// 2. DATA STORAGE (Local JSON Database)
const DATA_FILE = './butter_stats.json';

// Function to load existing data
const loadData = () => {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
};

// 3. ROUTES (The "Post Office" Windows)

// GET: View the leaderboard
app.get('/leaderboard', (req, res) => {
    const stats = loadData();
    // Sort by highest "Butter Points"
    const topChefs = stats.sort((a, b) => b.score - a.score).slice(0, 10);
    res.json(topChefs);
});

// POST: Save a new cooking session
app.post('/save-session', (req, res) => {
    const { playerName, score, butterType, status } = req.body;

    if (!playerName || score === undefined) {
        return res.status(400).json({ error: "Incomplete cooking data." });
    }

    const newEntry = {
        playerName,
        score,
        butterType,
        status, // e.g., "Golden Brown", "Burnt", "Liquid"
        timestamp: new Date().toISOString()
    };

    const allStats = loadData();
    allStats.push(newEntry);

    // Save to the JSON file so data persists if you restart the server
    fs.writeFileSync(DATA_FILE, JSON.stringify(allStats, null, 2));

    console.log(`[VORTEX_LOG]: ${playerName} just fried ${butterType}. Score: ${score}`);
    res.json({ message: "DATA_ARCHIVED", entry: newEntry });
});

// 4. START SERVER
app.listen(PORT, () => {
    console.log(`
    =========================================
    VORTEX_BACKEND INITIALIZED
    STATUS: LISTENING
    PORT: ${PORT}
    URL: http://localhost:${PORT}
    =========================================
    `);
});