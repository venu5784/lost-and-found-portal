const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const reportsRouter = require('./routes/reports');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/lostfound';
mongoose
  .connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err.message || err));

// API routes
app.use('/api/reports', reportsRouter);

// Serve frontend static assets from the project root so HTML can reference
// the `frontend/assets/...` paths. Enable caching for static assets.
const frontendPath = path.join(__dirname, '..');
try {
  const compression = require('compression');
  app.use(compression());
} catch (e) {
  // compression is optional; if not installed, continue without it
}
app.use(express.static(frontendPath, { maxAge: '1d' }));

// Fallback: if request doesn't match /api, serve frontend index (SPA friendly)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'API route not found' });
  }
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
