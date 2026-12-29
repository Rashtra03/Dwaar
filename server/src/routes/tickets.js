import { Router } from 'express';
import Ticket from '../models/Ticket.js';
import { normalizeCode } from '../codes.js';
import { HttpError } from '../validate.js';

const router = Router();

// The code is the secret: anyone who has it can view the pass.
router.get('/:code', async (req, res) => {
  const ticket = await Ticket.findOne({ code: normalizeCode(req.params.code) }).populate('event');
  if (!ticket?.event) throw new HttpError(404, 'No pass matches this code.');

  const { title, venue, startsAt, id } = ticket.event;
  res.json({
    code: ticket.code,
    name: ticket.name,
    checkedInAt: ticket.checkedInAt,
    event: { id, title, venue, startsAt },
  });
});

export default router;
