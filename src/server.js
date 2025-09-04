const express = require('express');
const session = require('express-session');
const crypto = require('crypto');
const db = require('./db');
const { ensureDefaultData } = require('./db/seed');
const authRouter = require('./routes/auth');
const { ensureAuthenticated, requireRole } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
app.use(session({
	name: 'sid',
	secret: sessionSecret,
	resave: false,
	saveUninitialized: false,
	cookie: {
		httpOnly: true,
		sameSite: 'lax',
		secure: false,
		maxAge: 1000 * 60 * 60 * 8
	}
}));

app.use('/auth', authRouter);

app.get('/me', ensureAuthenticated, (req, res) => {
	res.json({ user: req.session.user });
});

app.get('/admin', ensureAuthenticated, requireRole('admin'), (req, res) => {
	res.json({ message: 'Welcome, admin!' });
});

app.get('/', (req, res) => {
	res.json({ status: 'ok' });
});

ensureDefaultData().then(() => {
	app.listen(PORT, () => {
		console.log(`Server listening on http://localhost:${PORT}`);
	});
}); 