require('dotenv').config();
const db = require('./client');

const minions = [
  { name: 'Kevin', image_url: 'https://example.com/kevin.png' },
  { name: 'Stuart', image_url: 'https://example.com/stuart.png' },
  { name: 'Bob', image_url: 'https://example.com/bob.png' },
  { name: 'Dave', image_url: 'https://example.com/dave.png' },
  { name: 'Phil', image_url: 'https://example.com/phil.png' },
];

const jobs = [
  'Banana Quality Inspector',
  'Explosives Intern',
  'Villain Liaison',
  'Shrink Ray Technician',
  'Getaway Driver',
  'Lab Assistant',
  'Evil Laugh Coach',
  'Toilet Paper Strategist',
];

const comments = [
  'Surprisingly competent.',
  'Needs supervision around lasers.',
  'Great team player, terrible driver.',
  'Invented a new dance mid-mission.',
  'Ate all the bananas. Again.',
  'Promoted for surviving Monday.',
];

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomTimestamp() {
  const now = new Date();
  const offset = Math.floor(Math.random() * 30); // days ago
  now.setDate(now.getDate() - offset);
  return now.toISOString();
}

async function seed() {
  await db.query('DELETE FROM reviews');
  await db.query('DELETE FROM minions');

  for (const minion of minions) {
    const job = getRandom(jobs);
    const score = Math.floor(Math.random() * 101); // 0–100
    const result = await db.query(
      `INSERT INTO minions (name, job, performance_score, image_url) VALUES ($1, $2, $3, $4) RETURNING id`,
      [minion.name, job, score, minion.image_url]
    );

    const minionId = result.rows[0].id;
    const reviewCount = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < reviewCount; i++) {
      await db.query(
        `INSERT INTO reviews (minion_id, rating, comment, created_at) VALUES ($1, $2, $3, $4)`,
        [minionId, Math.ceil(Math.random() * 5), getRandom(comments), getRandomTimestamp()]
      );
    }
  }

  console.log('Seeded Minions with performance scores and reviews');
}

seed();