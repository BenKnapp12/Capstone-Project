const express = require('express');
const db = require('../db/client');
const router = express.Router();

// 🧪 Simulate reviews for all minions
router.post('/simulate', async (req, res) => {
  const minions = await db.query('SELECT id, job FROM minions');
  const comments = [
    'Promoted for surviving Monday.',
    'Invented a new dance mid-mission.',
    'Needs supervision around lasers.',
    'Great team player, terrible driver.',
    'Ate all the bananas. Again.',
    'Surprisingly competent.'
  ];

  const reviews = [];

  for (const { id, job } of minions.rows) {
    const count = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < count; i++) {
      const comment = comments[Math.floor(Math.random() * comments.length)];
      const rating = Math.floor(Math.random() * 5) + 1;
      reviews.push({
        minion_id: id,
        rating,
        comment,
        created_at: new Date(Date.now() - Math.random() * 1000000000)
      });
    }
  }

  for (const r of reviews) {
    await db.query(
      'INSERT INTO reviews (minion_id, rating, comment, created_at) VALUES ($1, $2, $3, $4)',
      [r.minion_id, r.rating, r.comment, r.created_at]
    );
  }

  res.json({ inserted: reviews.length });
});

module.exports = router;