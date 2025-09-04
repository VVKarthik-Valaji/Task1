const db = require('./index');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

function getRoleIdByName(name) {
	const row = db.prepare('SELECT id FROM roles WHERE name = ?').get(name);
	return row ? row.id : null;
}

function createRole(name) {
	const id = uuidv4();
	db.prepare('INSERT INTO roles (id, name) VALUES (?, ?)').run(id, name);
	return id;
}

async function ensureDefaultData() {
	let userRoleId = getRoleIdByName('user');
	if (!userRoleId) userRoleId = createRole('user');

	let adminRoleId = getRoleIdByName('admin');
	if (!adminRoleId) adminRoleId = createRole('admin');

	const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@example.com');
	if (!existingAdmin) {
		const id = uuidv4();
		const passwordHash = await bcrypt.hash('admin123', 12);
		db.prepare('INSERT INTO users (id, email, password_hash, role_id) VALUES (?, ?, ?, ?)')
			.run(id, 'admin@example.com', passwordHash, adminRoleId);
		return { createdAdmin: true };
	}
	return { createdAdmin: false };
}

module.exports = { ensureDefaultData }; 