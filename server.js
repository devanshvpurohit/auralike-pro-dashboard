// AuraLike Pro Dashboard - Backend Server
const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'sessions.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Ensure data directory exists
async function ensureDataDir() {
  const dataDir = path.join(__dirname, 'data');
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
  
  // Initialize sessions file if it doesn't exist
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify({ sessions: [] }, null, 2));
  }
}

// Read sessions from file
async function readSessions() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { sessions: [] };
  }
}

// Write sessions to file
async function writeSessions(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// API Routes

// POST /api/log - Receive session log from extension
app.post('/api/log', async (req, res) => {
  try {
    const sessionData = req.body;
    
    // Validate required fields
    if (!sessionData.userId || !sessionData.startTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Add session ID and received timestamp
    const session = {
      id: Date.now().toString(),
      ...sessionData,
      receivedAt: new Date().toISOString()
    };
    
    // Read existing sessions
    const data = await readSessions();
    
    // Add new session
    data.sessions.unshift(session);
    
    // Keep only last 1000 sessions
    if (data.sessions.length > 1000) {
      data.sessions = data.sessions.slice(0, 1000);
    }
    
    // Save to file
    await writeSessions(data);
    
    console.log(`✓ Session logged for user: ${sessionData.userId}`);
    res.json({ success: true, sessionId: session.id });
  } catch (error) {
    console.error('Error logging session:', error);
    res.status(500).json({ error: 'Failed to log session' });
  }
});

// GET /api/sessions - Get all sessions
app.get('/api/sessions', async (req, res) => {
  try {
    const data = await readSessions();
    res.json(data.sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// GET /api/sessions/:userId - Get sessions for specific user
app.get('/api/sessions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await readSessions();
    const userSessions = data.sessions.filter(s => s.userId === userId);
    res.json(userSessions);
  } catch (error) {
    console.error('Error fetching user sessions:', error);
    res.status(500).json({ error: 'Failed to fetch user sessions' });
  }
});

// GET /api/stats - Get overall statistics
app.get('/api/stats', async (req, res) => {
  try {
    const data = await readSessions();
    const sessions = data.sessions;
    
    const stats = {
      totalSessions: sessions.length,
      totalLikes: sessions.reduce((sum, s) => sum + (s.totalLikes || 0), 0),
      totalComments: sessions.reduce((sum, s) => sum + (s.totalComments || 0), 0),
      totalSaves: sessions.reduce((sum, s) => sum + (s.totalSaves || 0), 0),
      totalPosts: sessions.reduce((sum, s) => sum + (s.totalPosts || 0), 0),
      uniqueUsers: [...new Set(sessions.map(s => s.userId))].length,
      platforms: sessions.reduce((acc, s) => {
        acc[s.platform] = (acc[s.platform] || 0) + 1;
        return acc;
      }, {}),
      recentSessions: sessions.slice(0, 10)
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// DELETE /api/sessions/:id - Delete a session
app.delete('/api/sessions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await readSessions();
    
    data.sessions = data.sessions.filter(s => s.id !== id);
    await writeSessions(data);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting session:', error);
    res.status(500).json({ error: 'Failed to delete session' });
  }
});

// Start server
async function startServer() {
  await ensureDataDir();
  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║        🚀 AuraLike Pro Dashboard Server              ║
║                                                       ║
║        Server running on: http://localhost:${PORT}     ║
║        Dashboard: http://localhost:${PORT}/            ║
║        API Endpoint: http://localhost:${PORT}/api/log  ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `);
  });
}

startServer();
