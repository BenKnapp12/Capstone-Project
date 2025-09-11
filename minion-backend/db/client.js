require('dotenv').config();
const { Pool } = require('pg');

if (typeof process.env.DATABASE_URL !== 'string') {
  throw new Error('DATABASE_URL must be a string');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
const db = require('./client');
console.log('Connecting with:', process.env.DATABASE_URL);