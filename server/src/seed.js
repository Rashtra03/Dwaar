// Creates a local organizer account and one sample event.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from './models/User.js';
import Event from './models/Event.js';

if (process.env.NODE_ENV === 'production') {
  console.error('The seed script is for local development only.');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);

const email = 'demo@dwaar.test';
const password = 'demo-password';

const user =
  (await User.findOne({ email })) ??
  (await User.create({ name: 'Demo Organizer', email, passwordHash: await bcrypt.hash(password, 12) }));

if (!(await Event.exists({ owner: user._id }))) {
  await Event.create({
    owner: user._id,
    title: 'Sample: Annual Tech Fest',
    description: 'A sample event for trying out passes and the gate scanner.',
    venue: 'College auditorium',
    startsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    capacity: 200,
  });
}

console.log(`Sample data ready. Log in with ${email} / ${password}`);
await mongoose.disconnect();
