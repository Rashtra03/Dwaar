import { Router } from 'express';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import { requireAuth } from '../middleware/auth.js';
import { registerLimit } from '../middleware/limits.js';
import { newCode, normalizeCode } from '../codes.js';
import { HttpError, email, text } from '../validate.js';

const router = Router();

// An event stays open for a day after it starts, so late arrivals can still register.
const openSince = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

const publicEvent = (e) => ({
  id: e.id,
  title: e.title,
  description: e.description,
  venue: e.venue,
  startsAt: e.startsAt,
  capacity: e.capacity,
  seatsLeft: Math.max(e.capacity - e.registered, 0),
  closed: e.startsAt < openSince(),
});

async function findOwnEvent(req) {
  const event = await Event.findOne({ _id: req.params.id, owner: req.userId });
  if (!event) throw new HttpError(404, 'Event not found.');
  return event;
}

async function summary(event) {
  const checkedIn = await Ticket.countDocuments({ event: event._id, checkedInAt: { $ne: null } });
  return { ...publicEvent(event), registered: event.registered, checkedIn };
}

router.get('/', async (req, res) => {
  const events = await Event.find({ startsAt: { $gte: openSince() } }).sort({ startsAt: 1 }).limit(50);
  res.json(events.map(publicEvent));
});

router.get('/mine', requireAuth, async (req, res) => {
  const events = await Event.find({ owner: req.userId }).sort({ startsAt: -1 });
  res.json(await Promise.all(events.map(summary)));
});

router.post('/', requireAuth, async (req, res) => {
  const startsAt = new Date(text(req.body?.startsAt, 'Date and time', { max: 40 }));
  if (Number.isNaN(startsAt.getTime()) || startsAt < new Date()) {
    throw new HttpError(400, 'Choose a date and time in the future.');
  }
  const capacity = Number(req.body?.capacity);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000) {
    throw new HttpError(400, 'Capacity must be a whole number from 1 to 100000.');
  }
  const event = await Event.create({
    owner: req.userId,
    title: text(req.body?.title, 'Title'),
    description: text(req.body?.description, 'Description', { max: 2000, required: false }),
    venue: text(req.body?.venue, 'Venue', { max: 160 }),
    startsAt,
    capacity,
  });
  res.status(201).json(publicEvent(event));
});

router.get('/:id', async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new HttpError(404, 'Event not found.');
  res.json(publicEvent(event));
});

router.get('/:id/summary', requireAuth, async (req, res) => {
  res.json(await summary(await findOwnEvent(req)));
});

router.post('/:id/register', registerLimit, async (req, res) => {
  const name = text(req.body?.name, 'Name', { max: 80 });
  const address = email(req.body?.email);

  // Claim a seat first. The condition and the increment happen in one database step.
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, startsAt: { $gte: openSince() }, $expr: { $lt: ['$registered', '$capacity'] } },
    { $inc: { registered: 1 } }
  );
  if (!event) {
    const existing = await Event.findById(req.params.id);
    if (!existing) throw new HttpError(404, 'Event not found.');
    if (existing.startsAt < openSince()) throw new HttpError(410, 'Registration for this event has closed.');
    throw new HttpError(409, 'This event is full.');
  }

  try {
    const ticket = await Ticket.create({ event: event._id, name, email: address, code: newCode() });
    res.status(201).json({ code: ticket.code });
  } catch (error) {
    await Event.updateOne({ _id: event._id }, { $inc: { registered: -1 } });
    if (error.code === 11000 && error.keyPattern?.email) {
      throw new HttpError(409, 'This email already has a pass for this event.');
    }
    throw error;
  }
});

router.post('/:id/checkin', requireAuth, async (req, res) => {
  const event = await findOwnEvent(req);
  const code = normalizeCode(req.body?.code);
  if (!code) throw new HttpError(400, 'Enter a pass code.');

  // Matches only an unused pass, so two gates scanning it together can't both admit it.
  const admitted = await Ticket.findOneAndUpdate(
    { code, event: event._id, checkedInAt: null },
    { checkedInAt: new Date() },
    { returnDocument: 'after' }
  );
  const ticket = admitted ?? (await Ticket.findOne({ code, event: event._id }));
  if (!ticket) return res.json({ result: 'invalid', code });

  res.json({
    result: admitted ? 'admitted' : 'used',
    code,
    name: ticket.name,
    checkedInAt: ticket.checkedInAt,
  });
});

export default router;
