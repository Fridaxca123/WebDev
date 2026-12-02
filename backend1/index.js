require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { exec, all, run } = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const chatRoutes = require('./routes/chatBotRoutes');

//fail fast if the token secret is missing (needed by /user/login)
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Add it to backend1/.env before starting the server.');
    process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

app.use('/user', userRoutes);
app.use('/products', productRoutes);
app.use('/chat', chatRoutes);

app.get('/', (req, res) => {
    res.json({ mensaje: 'API funcionando correctamente' });
});

const PORT = process.env.PORT || 3000;
const initSQL = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');

const initializeDatabase = async () => {
    //create tables on a fresh database
    await exec(initSQL);

    //older databases already have a users table without the role column
    const columns = await all('PRAGMA table_info(users)');
    if (!columns.some((column) => column.name === 'role')) {
        await run(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'client'
                   CHECK (role IN ('client','admin'))`);
        console.log('Added role column to users table');
    }
};

initializeDatabase()
    .then(() => {
        console.log('Database tables initialized');
        app.listen(PORT, () => {
            console.log(`Servidor Express corriendo en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Failed to initialize database tables:', err.message);
        process.exit(1);
    });
