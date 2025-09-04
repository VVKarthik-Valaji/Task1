const express = require('express');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const router = express.Router();

router.post('/register', async (req, res) => {
	const { email, password, role = 'user' } = req.body || {};
	if (!email || !password) {
		return res.status(400).json({ error: 'Email and password are required' });
	}
	const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
	if (existing) {
		return res.status(409).json({ error: 'Email already registered' });
	}
	const roleRow = db.prepare('SELECT id FROM roles WHERE name = ?').get(role);
	if (!roleRow) {
		return res.status(400).json({ error: 'Invalid role' });
	}
	const passwordHash = await bcrypt.hash(password, 12);
	const id = uuidv4();
	db.prepare('INSERT INTO users (id, email, password_hash, role_id) VALUES (?, ?, ?, ?)')
		.run(id, email, passwordHash, roleRow.id);
	return res.status(201).json({ id, email, role });
});

router.post('/login', async (req, res) => {
	const { email, password } = req.body || {};
	if (!email || !password) {
		return res.status(400).json({ error: 'Email and password are required' });
	}
	const row = db.prepare(`
		SELECT users.id as id, users.email as email, users.password_hash as password_hash, roles.name as role
		FROM users JOIN roles ON roles.id = users.role_id WHERE users.email = ?
	`).get(email);
	if (!row) {
		return res.status(401).json({ error: 'Invalid credentials' });
	}
	const passwordOk = await bcrypt.compare(password, row.password_hash);
	if (!passwordOk) {
		return res.status(401).json({ error: 'Invalid credentials' });
	}
	req.session.user = { id: row.id, email: row.email, role: row.role };
	return res.json({ message: 'Logged in', user: req.session.user });
});

router.post('/logout', (req, res) => {
	if (req.session) {
		req.session.destroy(() => {
			res.clearCookie('sid');
			return res.json({ message: 'Logged out' });
		});
	} else {
		return res.json({ message: 'Logged out' });
	}
});

module.exports = router; 