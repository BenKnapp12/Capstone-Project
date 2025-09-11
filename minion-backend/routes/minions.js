const express = require('express');
const db = require('../db/client');
const router = express.Router();

// 🧠 Tag map for review intelligence
const tagMap = {
  monday: 'Resilience',
  driver: 'Risk',
  lasers: 'Supervision',
  bananas: 'Impulse Control',
  dance: 'Creativity',
  team: 'Teamwork',
  promoted: 'Resilience',
  competent: 'Reliability'
};

// ✅ Get all minions
router.get('/', async (req, res) => {
  const result = await db.query('SELECT * FROM minions');
  res.json(result.rows);
});

// ✅ Get all minions with nested reviews + filters + sorting
router.get('/all-with-reviews', async (req, res) => {
  const { minScore, sort } = req.query;

  const result = await db.query(`
    SELECT 
      m.id AS minion_id,
      m.name,
      m.job,
      m.performance_score,
      m.image_url,
      r.rating,
      r.comment,
      r.created_at
    FROM minions m
    LEFT JOIN reviews r ON m.id = r.minion_id
    ORDER BY m.id, r.created_at DESC;
  `);

  const minionMap = new Map();

  for (const row of result.rows) {
    const {
      minion_id, name, job, performance_score, image_url,
      rating, comment, created_at
    } = row;

    if (!minionMap.has(minion_id)) {
      minionMap.set(minion_id, {
        id: minion_id,
        name,
        job,
        performance_score: parseInt(performance_score),
        image_url,
        reviews: []
      });
    }

    if (rating !== null) {
      minionMap.get(minion_id).reviews.push({ rating, comment, created_at });
    }
  }

  let minions = Array.from(minionMap.values());

  // ✅ Apply minScore filter
  const scoreThreshold = parseInt(minScore);
  if (!isNaN(scoreThreshold)) {
    minions = minions.filter(m => m.performance_score >= scoreThreshold);
  }

  
  if (sort === 'reviews') {
    minions.sort((a, b) => b.reviews.length - a.reviews.length);
  }

  res.json(minions);
});

// 🧠 Get review tags for a single minion
router.get('/:id/tags', async (req, res) => {
  const { id } = req.params;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) return res.status(400).json({ error: 'Invalid minion ID' });

  const reviews = await db.query('SELECT comment FROM reviews WHERE minion_id = $1', [parsedId]);

  const tags = new Set();
  for (const { comment } of reviews.rows) {
    for (const keyword in tagMap) {
      if (comment.toLowerCase().includes(keyword)) {
        tags.add(tagMap[keyword]);
      }
    }
  }

  res.json({ minionId: parsedId, tags: Array.from(tags) });
});

// 🧬 Minion DNA generator
router.get('/:id/dna', async (req, res) => {
  const { id } = req.params;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) return res.status(400).json({ error: 'Invalid minion ID' });

  const minion = await db.query('SELECT * FROM minions WHERE id = $1', [parsedId]);
  if (!minion.rows.length) return res.status(404).json({ error: 'Minion not found' });

  const traits = {
    banana_affinity: Math.floor(Math.random() * 100),
    chaos_tolerance: Math.floor(Math.random() * 100),
    dance_frequency: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
    mutation_risk: ['Low', 'Moderate', 'High'][Math.floor(Math.random() * 3)]
  };

  res.json({ id: parsedId, name: minion.rows[0].name, dna: traits });
});

// ✅ Get a single minion with its reviews
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) return res.status(400).json({ error: 'Invalid minion ID' });

  const minion = await db.query('SELECT * FROM minions WHERE id = $1', [parsedId]);
  const reviews = await db.query('SELECT * FROM reviews WHERE minion_id = $1', [parsedId]);
  res.json({ ...minion.rows[0], reviews: reviews.rows });
});

module.exports = router;