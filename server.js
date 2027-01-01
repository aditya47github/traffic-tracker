const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 1. Setup SQLite Database (डेटाबेस सेटअप)
const db = new sqlite3.Database('./analytics.db', (err) => {
    if (err) console.error('Database Error:', err.message);
    else console.log('Connected to SQLite database.');
});

// Create table if it doesn't exist (टेबल बनाएं)
db.run(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id TEXT,
    session_id TEXT,
    event_type TEXT,
    page_url TEXT,
    referrer TEXT,
    device TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// 2. API Endpoint to Collect Traffic Data (डेटा कलेक्ट करने का API)
app.post('/api/collect', (req, res) => {
    const { visitor_id, session_id, event_type, page_url, referrer } = req.body;
    const userAgent = req.headers['user-agent'] || 'Unknown';
    
    // Simple device detection (डिवाइस की पहचान)
    const device = /mobile/i.test(userAgent) ? 'Mobile' : 'Desktop';

    const query = `INSERT INTO events (visitor_id, session_id, event_type, page_url, referrer, device) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(query, [visitor_id, session_id, event_type, page_url, referrer, device], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json({ status: 'success', id: this.lastID });
    });
});

// 3. API Endpoint for Dashboard Stats (डैशबोर्ड के लिए डेटा भेजने का API)
app.get('/api/stats', (req, res) => {
    const stats = {};

    db.get(`SELECT COUNT(*) as totalViews, COUNT(DISTINCT visitor_id) as uniqueVisitors FROM events WHERE event_type = 'pageview'`, (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        stats.overview = row;

        db.all(`SELECT page_url, COUNT(*) as views FROM events WHERE event_type = 'pageview' GROUP BY page_url ORDER BY views DESC LIMIT 5`, (err, pages) => {
            stats.topPages = pages;

            db.all(`SELECT device, COUNT(*) as count FROM events GROUP BY device`, (err, devices) => {
                stats.devices = devices;

                db.all(`SELECT * FROM events ORDER BY timestamp DESC LIMIT 10`, (err, recent) => {
                    stats.recentEvents = recent;
                    res.json(stats);
                });
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Dashboard: http://localhost:${PORT}/dashboard.html`);
    console.log(`Test Site: http://localhost:${PORT}/test-site.html`);
});
