import type { Request, Response } from 'express';
import { successResponse } from '../../utils/response.js';
import { createBooking } from './booking.service.js';
import { bookingParamsSchema, createBookingSchema } from './booking.validation.js';

export async function createBookingHandler(req: Request, res: Response): Promise<void> {
  const { id } = bookingParamsSchema.parse(req.params);
  const input = createBookingSchema.parse(req.body);
  const booking = await createBooking(id, input);
  res.status(201).json(successResponse('Booking created successfully', booking));
}
