function ensureAuthenticated(req, res, next) {
	if (req.session && req.session.user) return next();
	return res.status(401).json({ error: 'Authentication required' });
}

function requireRole(requiredRole) {
	return (req, res, next) => {
		if (!req.session || !req.session.user) {
			return res.status(401).json({ error: 'Authentication required' });
		}
		const { role } = req.session.user;
		if (role !== requiredRole) {
			return res.status(403).json({ error: 'Forbidden' });
		}
		next();
	};
}

module.exports = { ensureAuthenticated, requireRole }; 