const jwt = require('jsonwebtoken');
const { HttpError } = require('../lib/http');

function authenticate(secret) {
    return (req, res, next) => {
        const header = req.get('Authorization') || '';
        if (!header.startsWith('Bearer ')) return next(new HttpError(401, 'Please log in.'));
        try {
            const payload = jwt.verify(header.slice(7), secret, { algorithms: ['HS256'] });
            const userId = Number(payload.sub);
            if (!Number.isInteger(userId) || userId < 1) throw new Error('Invalid subject');
            req.userId = userId;
            next();
        } catch {
            next(new HttpError(401, 'Your session has expired. Please log in again.'));
        }
    };
}

module.exports = authenticate;
