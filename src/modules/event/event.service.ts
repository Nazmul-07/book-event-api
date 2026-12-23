import { EventModel } from '../../models/event.model.js';
import type { CreateEventInput } from './event.validation.js';

export async function createEvent(input: CreateEventInput) {
  return EventModel.create({
    title: input.title,
    date: new Date(input.date),
    totalSeats: input.totalSeats,
    availableSeats: input.totalSeats,
  });
}

export async function getAllEvents() {
  return EventModel.find().sort({ date: 1 }).lean();
}
