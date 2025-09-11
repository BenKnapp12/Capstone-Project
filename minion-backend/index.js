const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Mount routers
const minionsRouter = require(path.join(__dirname, 'routes', 'minions'));
const reviewsRouter = require(path.join(__dirname, 'routes', 'reviews'));
app.use('/api/minions', minionsRouter);
app.use('/api/reviews', reviewsRouter);

// ✅ Health check
app.get('/api/test', (req, res) => {
  res.send('✅ API is up and running');
});

app.listen(3001, () => {
  console.log('🚀 Server is running at http://localhost:3001');
});