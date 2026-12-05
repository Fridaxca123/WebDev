require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { exec, all, run } = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const chatRoutes = require('./routes/chatBotRoutes');
const cartRoutes = require('./routes/cartRoutes');


//fail fast if the token secret is missing (needed by /user/login)
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Add it to backend1/.env before starting the server.');
    process.exit(1);
}


app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.use('/user', userRoutes);
app.use('/products', productRoutes);
app.use('/chat', chatRoutes);
app.use('/cart', cartRoutes);


app.get('/', (req, res) => {
    res.json({ mensaje: 'API funcionando correctamente' });
});

const PORT = process.env.PORT || 3000;
const initSQL = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');

const initializeDatabase = async () => {
    //create tables on a fresh database
    await exec(initSQL);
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
