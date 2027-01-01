const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'analytics.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readEvents() {
    if (!fs.existsSync(DB_FILE)) return [];
    try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { return []; }
}

function saveEvents(events) {
    fs.writeFileSync(DB_FILE, JSON.stringify(events, null, 2));
}

app.post('/api/collect', (req, res) => {
    const { visitor_id, session_id, event_type, page_url, referrer } = req.body;
    const device = /mobile/i.test(req.headers['user-agent'] || '') ? 'Mobile' : 'Desktop';

    const events = readEvents();
    const newEvent = {
        id: events.length + 1,
        visitor_id,
        session_id,
        event_type,
        page_url,
        referrer,
        device,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };
    events.push(newEvent);
    saveEvents(events);
    res.status(200).json({ status: 'success' });
});

app.get('/api/stats', (req, res) => {
    const events = readEvents();
    const pageviews = events.filter(e => e.event_type === 'pageview');
    const uniqueVisitors = new Set(pageviews.map(e => e.visitor_id)).size;

    const pageCounts = {};
    pageviews.forEach(e => { pageCounts[e.page_url] = (pageCounts[e.page_url] || 0) + 1; });
    const topPages = Object.entries(pageCounts)
        .map(([page_url, views]) => ({ page_url, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 5);

    res.json({
        overview: { totalViews: pageviews.length, uniqueVisitors },
        topPages,
        recentEvents: [...events].reverse().slice(0, 10)
    });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
