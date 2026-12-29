import { rateLimit } from 'express-rate-limit';

const limiter = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    message: { error: 'Too many attempts. Wait a few minutes and try again.' },
  });

export const authLimit = limiter(30);
// Higher, because a whole campus can share one public IP address.
export const registerLimit = limiter(300);
