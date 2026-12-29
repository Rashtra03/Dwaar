import jwt from 'jsonwebtoken';
import { HttpError } from '../validate.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Log in to continue.');

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    throw new HttpError(401, 'Your session has ended. Log in again.');
  }
  next();
}
