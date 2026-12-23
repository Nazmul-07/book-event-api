import cors from 'cors';
import express from 'express';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { notFoundMiddleware } from './middlewares/not-found.middleware.js';
import { bookingRouter } from './modules/booking/booking.route.js';
import { eventRouter } from './modules/event/event.route.js';

export const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/api/events', eventRouter);
app.use('/api/events', bookingRouter);
app.use(notFoundMiddleware);
app.use(errorMiddleware);
