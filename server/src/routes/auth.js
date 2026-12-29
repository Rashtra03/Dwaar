import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { authLimit } from '../middleware/limits.js';
import { HttpError, email, text } from '../validate.js';

const router = Router();
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

router.post('/signup', authLimit, async (req, res) => {
  const name = text(req.body?.name, 'Name', { max: 80 });
  const address = email(req.body?.email);
  const password = text(req.body?.password, 'Password', { max: 72 });
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters.');

  if (await User.exists({ email: address })) {
    throw new HttpError(409, 'That email already has an account. Log in instead.');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email: address, passwordHash });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', authLimit, async (req, res) => {
  const address = email(req.body?.email);
  const password = text(req.body?.password, 'Password', { max: 72 });
  const user = await User.findOne({ email: address });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

export default router;
