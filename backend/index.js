const { rateLimit } = require('express-rate-limit');
const express = require('express')
const mysql = require('mysql2')
const path = require('node:path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const app = express()
const port = process.env.PORT || 3000

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    serverPublicKey: process.env.DB_SERVER_PUBLIC_KEY,
    database: process.env.DB
})


app.get('/', (req, res) => {
    res.send("your stupid")
})

// Create the limiter once when the application starts.
const spotsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100,              // Allow 100 requests per client IP/window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Request limit reached. Please try again later.',
  },
});

// Run the limiter before the database handler.
app.get('/getSpots', spotsLimiter, (req, res) => {
  pool.query('SELECT * FROM Spots', (error, results) => {
    if (error) {
      console.error('GET /getSpots database error:', error.code);

      return res.status(500).json({
        error: 'Unable to retrieve spots.',
      });
    }

    return res.json(results);
  });
});

app.listen(port, process.env.HOST, () => {
    console.log(`SmartPark server listening on port ${port}`)
})
