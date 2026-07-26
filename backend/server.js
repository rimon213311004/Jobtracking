require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const jobRoutes = require('./routes/jobs');
const { syncBdjobs, startAutoSync } = require('./services/bdjobsSync');
const { issueToken, checkCredentials, requireAuth, verifyToken } = require('./services/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!checkCredentials(email, password)) {
    return res.status(401).json({ error: 'Incorrect email or password' });
  }
  res.json({ token: issueToken(email), email });
});

app.use('/api/jobs', requireAuth, jobRoutes(io));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 });
});

// Manual sync trigger from the dashboard's "Sync now" button.
app.post('/api/sync/bdjobs', requireAuth, async (req, res) => {
  try {
    const result = await syncBdjobs(io);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!verifyToken(token)) return next(new Error('Unauthorized'));
  next();
});

io.on('connection', (socket) => {
  console.log(`[socket] client connected: ${socket.id}`);
  socket.on('disconnect', () => console.log(`[socket] client left: ${socket.id}`));
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI, { dbName: 'jobtracking' })
  .then(() => {
    console.log('[db] connected to MongoDB');
    server.listen(PORT, () => {
      console.log(`[server] listening on http://localhost:${PORT}`);
      startAutoSync(io);
    });
  })
  .catch((err) => {
    console.error('[db] connection failed:', err.message);
    process.exit(1);
  });
