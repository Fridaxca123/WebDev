//receive an HTTP request, validate the incoming data, call the model/repository, and send an HTTP response.
//import modelu containing db
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../model/userModel');
const SALT_ROUNDS = 10;

//define controller 
const createUser = async (req, res) => {
    try {
        //extract info
        const { name, email, password } = req.body;
        //validate inputs
        if (!name?.trim() || !email?.trim() || !password?.trim()) {
            return res.status(400).json({ error: 'All fields need to be filled' });
        }
        else if (password.trim().length < 8) {
            return res.status(400).json({ error: 'Password must have 8 characters' });

        }
        const hashedPassword = await bcrypt.hash(password.trim(), SALT_ROUNDS);
        //call the model
        const newUser = await userModel.createUser(name.trim(), email.trim().toLowerCase(), hashedPassword);
        //sends response (model only returns id, name and email)
        res.status(201).json(newUser); //201 created
        //if something goes wrong like db connection failing
    } catch (error) {
        console.error('createUser error:', error); //log error for debugging
        if (error.message && error.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'That email has been used before.' });
        }
        res.status(500).json({ error: 'Internal server error' });

    }
}

const getUsers = async (req, res) => {
    try {
        const users = await userModel.fetchAll();
        res.status(200).json(users);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error retrieving users' });

    }
}

const login = async (req, res) => {
    //executes login logic
    try {
        //extracts info from request
        const { email, password } = req.body;
        //validates input
        if (!email?.trim() || !password?.trim())
            return res.status(400).json({ error: 'Email and password are required' });

        //looks up the user by email
        const user = await userModel.findByEmail(email.trim().toLowerCase());
        //same generic message for unknown email and wrong password
        if (!user) return res.status(401).json({ error: 'Invalid email or password' });

        //checks if password is hashed
        const isHashed = user.password.startsWith('$2');
        const ok = isHashed
            //hashed 
            ? await bcrypt.compare(password.trim(), user.password)
            //not hashed 
            : user.password === password.trim();
        //check if auth is succesful
        if (!ok) return res.status(401).json({ error: 'Invalid email or password' });
        //Updating old passwords to hashed passwords
        if (!isHashed) {
            //updates db with hashed password
            await userModel.updatePassword(user.id, await bcrypt.hash(password.trim(), SALT_ROUNDS));
        }
        //generates jwt token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );
        //sends to frontend (never include the password)
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } //execute if something goes wrong
    catch (err) {
        console.error('login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createUser, getUsers, login };
