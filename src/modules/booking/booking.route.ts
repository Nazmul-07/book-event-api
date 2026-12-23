import { Router } from 'express';
import { createBookingHandler } from './booking.controller.js';

export const bookingRouter = Router();

bookingRouter.post('/:id/book', createBookingHandler);
