const { run, get, all } = require('../config/db');

//older databases may not have the role column yet (normally added when the server starts)
async function ensureRoleColumn() {
    const columns = await all('PRAGMA table_info(users)');
    if (!columns.some((column) => column.name === 'role')) {
        await run(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'client'
                   CHECK (role IN ('client','admin'))`);
        console.log('Added missing role column (existing users set to client)');
    }
}

// Usage: npm run set-role -- email@example.com admin
async function setRole() {
    const [email, role = 'admin'] = process.argv.slice(2);

    if (!email) {
        console.error('Usage: npm run set-role -- email@example.com [client|admin]');
        process.exit(1);
    }
    if (!['client', 'admin'].includes(role)) {
        console.error('Role must be either "client" or "admin".');
        process.exit(1);
    }

    await ensureRoleColumn();

    const user = await get('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (!user) {
        console.error(`No user found with email ${email}`);
        process.exit(1);
    }

    await run('UPDATE users SET role = ? WHERE id = ?', [role, user.id]);
    console.log(`${email} is now ${role}. Log out and log in again to refresh the token.`);
}

setRole()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('Failed to set role:', err.message);
        process.exit(1);
    });
