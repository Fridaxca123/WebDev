const { run, get, all } = require('../config/db.js');

const createUser = async (name, email, password) => {
    const result = await run(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, password]
    );
    return get('SELECT id, name, email FROM users WHERE id = ?',
        [result.lastID]
    );
};

const fetchAll = async () => {
    return all('SELECT id, name, email, role FROM users');
};

const findByEmail = async (email) => {
    return get('SELECT * FROM users WHERE email = ?',
        [email]
    );
};

const updatePassword = async (id, password) =>
    run('UPDATE users SET password = ? WHERE id = ?', [password, id]);

module.exports = { createUser, fetchAll, findByEmail, updatePassword };
