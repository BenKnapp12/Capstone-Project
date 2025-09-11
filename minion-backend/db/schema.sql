DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS minions;

CREATE TABLE minions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  job TEXT,
  performance_score INTEGER CHECK (performance_score BETWEEN 0 AND 100),
  image_url TEXT
);

CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  minion_id INTEGER REFERENCES minions(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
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