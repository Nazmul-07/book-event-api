import { Types } from 'mongoose';
import { BookingModel } from '../../models/booking.model.js';
import { EventModel } from '../../models/event.model.js';
import { HttpError } from '../../middlewares/error.middleware.js';
import type { CreateBookingInput } from './booking.validation.js';

export async function createBooking(eventId: string, input: CreateBookingInput) {
  const reservedEvent = await EventModel.findOneAndUpdate(
    { _id: new Types.ObjectId(eventId), availableSeats: { $gt: 0 } },
    { $inc: { availableSeats: -1 } },
    { returnDocument: 'after', runValidators: true },
  );

  if (!reservedEvent) {
    const eventExists = await EventModel.exists({ _id: eventId });
    if (!eventExists) {
      throw new HttpError(404, 'Event not found');
    }
    throw new HttpError(409, 'No seats available');
  }

  try {
    return await BookingModel.create({
      event: reservedEvent._id,
      name: input.name,
      email: input.email,
    });
  } catch (error) {
    // Compensate for the seat reservation; the condition prevents exceeding capacity.
    await EventModel.updateOne(
      {
        _id: reservedEvent._id,
        availableSeats: { $lt: reservedEvent.totalSeats },
      },
      { $inc: { availableSeats: 1 } },
    );

    if (isMongoDuplicateKeyError(error)) {
      throw new HttpError(409, 'This email has already booked this event');
    }

    throw error;
  }
}

function isMongoDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}
