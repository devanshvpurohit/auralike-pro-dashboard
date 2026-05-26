# AuraLike Pro Dashboard

A real-time analytics dashboard for tracking AuraLike Pro extension activity.

## Features

- 📊 **Real-time Statistics**: Track total likes, comments, saves, sessions, users, and posts
- 🔍 **Advanced Filtering**: Filter by user, platform, and date range
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile
- 🎨 **Beautiful UI**: Dark-themed cyberpunk design matching the extension
- 🔄 **Auto-refresh**: Updates every 30 seconds automatically
- 💾 **Persistent Storage**: All data saved to JSON file

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Navigate to the dashboard directory:
```bash
cd dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Configuration

### Change Port
Edit `server.js` and modify the PORT variable:
```javascript
const PORT = process.env.PORT || 3000;
```

Or set environment variable:
```bash
PORT=8080 npm start
```

### Configure Extension
In the AuraLike Pro extension popup:
1. Enable "Enable session logging to dashboard"
2. Enter the dashboard URL: `http://localhost:3000/api/log`
3. Start your automation session

## API Endpoints

### POST /api/log
Receive session log from extension
```json
{
  "userId": "user123",
  "startTime": "2026-05-26T10:30:00.000Z",
  "endTime": "2026-05-26T10:45:00.000Z",
  "totalLikes": 150,
  "totalComments": 30,
  "totalSaves": 50,
  "totalPosts": 150,
  "platform": "fanime"
}
```

### GET /api/sessions
Get all sessions

### GET /api/sessions/:userId
Get sessions for specific user

### GET /api/stats
Get overall statistics

### DELETE /api/sessions/:id
Delete a specific session

## Data Storage

Sessions are stored in `dashboard/data/sessions.json`

The file is automatically created on first run and maintains up to 1000 sessions.

## Deployment

### Deploy to Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Deploy to Vercel
```bash
vercel
```

### Deploy to Railway
```bash
railway up
```

### Deploy to DigitalOcean
Use the App Platform or deploy to a Droplet with PM2:
```bash
npm install -g pm2
pm2 start server.js --name auralike-dashboard
pm2 save
pm2 startup
```

## Security Notes

⚠️ **Important**: This dashboard has no authentication by default. For production use:

1. Add authentication middleware
2. Use HTTPS
3. Implement rate limiting
4. Add input validation
5. Set up CORS properly for your domain

## Troubleshooting

### Port already in use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Cannot connect from extension
- Ensure server is running
- Check firewall settings
- Verify the URL in extension settings
- Check browser console for CORS errors

### Data not persisting
- Check write permissions for `data/` directory
- Verify disk space
- Check server logs for errors

## License

MIT
