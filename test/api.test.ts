import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { app } from '../src/app.js';
import { BookingModel } from '../src/models/booking.model.js';
import { EventModel } from '../src/models/event.model.js';

let mongoServer: MongoMemoryServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), { dbName: 'event_booking_test' });
  await Promise.all([EventModel.init(), BookingModel.init()]);
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

test('creates an event with available seats initialized', async () => {
  const created = await request(app)
    .post('/api/events')
    .send({ title: 'Tech Conference 2026', date: '2027-01-15T10:00:00.000Z', totalSeats: 3 });

  assert.equal(created.status, 201);
  assert.equal(created.body.data.availableSeats, 3);
});

test('gets all events including total and available seats', async () => {
  const listed = await request(app).get('/api/events');
  assert.equal(listed.status, 200);
  assert.equal(listed.body.data.length, 1);
  assert.equal(listed.body.data[0].totalSeats, 3);
  assert.equal(listed.body.data[0].availableSeats, 3);
});

test('creates a booking and decreases available seats by one', async () => {
  const event = await createEvent(2);
  const payload = { name: 'Nazmul Hosen', email: 'nazmul@example.com' };

  const booked = await request(app).post(`/api/events/${event.id}/book`).send(payload);
  assert.equal(booked.status, 201);
  assert.equal((await EventModel.findById(event.id))?.availableSeats, 1);
});

test('rejects duplicate booking and restores the reserved seat', async () => {
  const event = await createEvent(2);
  const payload = { name: 'Nazmul Hosen', email: 'duplicate@example.com' };
  const first = await request(app).post(`/api/events/${event.id}/book`).send(payload);
  assert.equal(first.status, 201);

  const duplicate = await request(app).post(`/api/events/${event.id}/book`).send(payload);
  assert.equal(duplicate.status, 409);
  assert.equal((await EventModel.findById(event.id))?.availableSeats, 1);
});

test('returns 404 for a valid but missing event ID', async () => {
  const response = await request(app)
    .post('/api/events/64b000000000000000000001/book')
    .send({ name: 'Guest', email: 'guest@example.com' });

  assert.equal(response.status, 404);
});

test('rejects bookings when the only seat is taken', async () => {
  const event = await createEvent(1);
  const first = await request(app)
    .post(`/api/events/${event.id}/book`)
    .send({ name: 'First Guest', email: 'first@example.com' });
  const second = await request(app)
    .post(`/api/events/${event.id}/book`)
    .send({ name: 'Second Guest', email: 'second@example.com' });

  assert.equal(first.status, 201);
  assert.equal(second.status, 409);
  assert.equal((await EventModel.findById(event.id))?.availableSeats, 0);
});

test('rejects invalid event and booking inputs and malformed IDs', async () => {
  const invalidEvent = await request(app)
    .post('/api/events')
    .send({ title: '   ', date: 'not-a-date', totalSeats: 0 });
  assert.equal(invalidEvent.status, 400);

  const event = await createEvent(1);
  const invalidBooking = await request(app)
    .post(`/api/events/${event.id}/book`)
    .send({ name: 'Guest', email: 'not-an-email' });
  assert.equal(invalidBooking.status, 400);

  const invalidId = await request(app)
    .post('/api/events/not-an-object-id/book')
    .send({ name: 'Guest', email: 'guest@example.com' });
  assert.equal(invalidId.status, 400);
});

test('concurrent bookings never exceed event capacity', async () => {
  const event = await createEvent(5);
  const responses = await Promise.all(
    Array.from({ length: 20 }, (_, index) =>
      request(app)
        .post(`/api/events/${event.id}/book`)
        .send({ name: `Guest ${index}`, email: `guest${index}@example.com` }),
    ),
  );

  const successful = responses.filter((response) => response.status === 201);
  const conflicts = responses.filter((response) => response.status === 409);
  const savedEvent = await EventModel.findById(event.id);
  const bookingCount = await BookingModel.countDocuments({ event: event.id });

  assert.equal(successful.length, 5);
  assert.equal(conflicts.length, 15);
  assert.equal(bookingCount, 5);
  assert.equal(savedEvent?.availableSeats, 0);
  assert.ok((savedEvent?.availableSeats ?? -1) >= 0);
});

async function createEvent(totalSeats: number): Promise<{ id: string }> {
  const event = await EventModel.create({
    title: `Event with ${totalSeats} seats`,
    date: new Date('2027-01-15T10:00:00.000Z'),
    totalSeats,
  });
  return { id: event.id };
}
