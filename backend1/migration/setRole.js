const { run, get } = require('../config/db');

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
