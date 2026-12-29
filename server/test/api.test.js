import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import Event from '../src/models/Event.js';
import Ticket from '../src/models/Ticket.js';
import User from '../src/models/User.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const uri = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/dwaar_test';

let api;
let token;

const auth = (req, t = token) => req.set('Authorization', `Bearer ${t}`);

async function signup(email) {
  const res = await api.post('/api/auth/signup').send({ name: 'Organizer', email, password: 'long-password' });
  assert.equal(res.status, 201);
  return res.body.token;
}

async function createEvent(capacity = 10) {
  const res = await auth(api.post('/api/events')).send({
    title: 'Fest',
    venue: 'Hall',
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    capacity,
  });
  assert.equal(res.status, 201);
  return res.body.id;
}

const register = (id, email) => api.post(`/api/events/${id}/register`).send({ name: 'Asha', email });
const checkin = (id, code) => auth(api.post(`/api/events/${id}/checkin`)).send({ code });

before(async () => {
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Event.init(), Ticket.init()]);
  api = request(createApp());
  token = await signup('owner@example.com');
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('login rejects a wrong password', async () => {
  const res = await api.post('/api/auth/login').send({ email: 'owner@example.com', password: 'wrong-password' });
  assert.equal(res.status, 401);
});

test('creating an event needs a login', async () => {
  const res = await api.post('/api/events').send({});
  assert.equal(res.status, 401);
});

test('a pass admits one person, once', async () => {
  const id = await createEvent();
  const { body } = await register(id, 'a@example.com');

  const first = await checkin(id, body.code.toLowerCase().replaceAll('-', ' '));
  assert.equal(first.body.result, 'admitted');

  const second = await checkin(id, body.code);
  assert.equal(second.body.result, 'used');

  const unknown = await checkin(id, 'AAAA-BBBB-CCCC');
  assert.equal(unknown.body.result, 'invalid');
});

test('simultaneous scans admit only once', async () => {
  const id = await createEvent();
  const { body } = await register(id, 'b@example.com');
  const results = await Promise.all(Array.from({ length: 5 }, () => checkin(id, body.code)));
  assert.equal(results.filter((r) => r.body.result === 'admitted').length, 1);
});

test('a pass does not work at another event', async () => {
  const [one, two] = [await createEvent(), await createEvent()];
  const { body } = await register(one, 'c@example.com');
  const res = await checkin(two, body.code);
  assert.equal(res.body.result, 'invalid');
});

test('only the owner can scan for an event', async () => {
  const id = await createEvent();
  const other = await signup('other@example.com');
  const res = await auth(api.post(`/api/events/${id}/checkin`), other).send({ code: 'AAAA-BBBB-CCCC' });
  assert.equal(res.status, 404);
});

test('one email gets one pass, and capacity is never exceeded', async () => {
  const id = await createEvent(2);
  assert.equal((await register(id, 'd@example.com')).status, 201);
  assert.equal((await register(id, 'D@example.com')).status, 409);

  const rush = await Promise.all([1, 2, 3, 4].map((n) => register(id, `rush${n}@example.com`)));
  assert.equal(rush.filter((r) => r.status === 201).length, 1);

  const event = await api.get(`/api/events/${id}`);
  assert.equal(event.body.seatsLeft, 0);
});

test('a pass can be opened with its code', async () => {
  const id = await createEvent();
  const { body } = await register(id, 'e@example.com');
  const res = await api.get(`/api/tickets/${body.code}`);
  assert.equal(res.body.name, 'Asha');
  assert.equal(res.body.email, undefined);
});
