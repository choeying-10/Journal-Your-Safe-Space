// Backend/server.js
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config(); 

const PORT = process.env.PORT; 
const DATABASE_URL = process.env.DATABASE_URL; 
const JWT_SECRET = process.env.JWT_SECRET;


const app = express();
app.use(cors()); 
app.use(express.json()); 

// PostgreSQL connection pool
const pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

// --- 2. AUTHENTICATION MIDDLEWARE ---

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (token == null) return res.sendStatus(401); 
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403); 
        req.user = user; 
        next();
    });
};

// --- 3. AUTH ROUTES ---

// Signup
app.post('/api/signup', async (req, res) => {
    const { email, password } = req.body;
    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt); 

        const userResult = await pool.query(
            'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id',
            [email, passwordHash]
        );
        res.status(201).send({ message: 'User created successfully.', userId: userResult.rows[0].id });

    } catch (error) {
        if (error.code === '23505') { 
            return res.status(409).send({ message: 'Email already exists.' });
        }
        console.error("Signup error:", error);
        res.status(500).send({ message: 'Server error during signup.' });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userResult = await pool.query('SELECT id, password_hash FROM users WHERE email = $1', [email]);
        const user = userResult.rows[0];

        if (!user) {
            return res.status(400).send({ message: 'Invalid credentials.' });
        }

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            return res.status(400).send({ message: 'Invalid credentials.' });
        }

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: user.id, email } });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).send({ message: 'Server error during login.' });
    }
});

// --- 4. JOURNAL ROUTES ---

// GET All Journals for the authenticated user
app.get('/api/journals', authenticateToken, async (req, res) => {
    try {
        const journals = await pool.query(
            'SELECT id, title, content, created_at FROM journals WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.id] 
        );
        res.json(journals.rows);
    } catch (error) {
        console.error("Fetch journals error:", error);
        res.status(500).send({ message: 'Failed to fetch journals.' });
    }
});

// POST a new Journal entry
app.post('/api/journals', authenticateToken, async (req, res) => {
    const { title, content } = req.body;
    try {
        const newJournal = await pool.query(
            'INSERT INTO journals (user_id, title, content) VALUES ($1, $2, $3) RETURNING id, title, content, created_at',
            [req.user.id, title, content]
        );
        res.status(201).json(newJournal.rows[0]);
    } catch (error) {
        console.error("Post journal error:", error);
        res.status(500).send({ message: 'Failed to save journal.' });
    }
});

// DELETE a Journal entry
app.delete('/api/journals/:id', authenticateToken, async (req, res) => {
    const journalId = req.params.id;
    try {
        const result = await pool.query(
            'DELETE FROM journals WHERE id = $1 AND user_id = $2', 
            [journalId, req.user.id]
        );

        if (result.rowCount === 0) {
             return res.status(404).send({ message: 'Journal not found or unauthorized.' });
        }
        res.status(204).send(); 
    } catch (error) {
        console.error("Delete journal error:", error);
        res.status(500).send({ message: 'Failed to delete journal.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});