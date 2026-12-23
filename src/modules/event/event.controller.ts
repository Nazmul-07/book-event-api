import type { Request, Response } from 'express';
import { createEventSchema } from './event.validation.js';
import { createEvent, getAllEvents } from './event.service.js';
import { successResponse } from '../../utils/response.js';

export async function createEventHandler(req: Request, res: Response): Promise<void> {
  const input = createEventSchema.parse(req.body);
  const event = await createEvent(input);
  res.status(201).json(successResponse('Event created successfully', event));
}

export async function getAllEventsHandler(_req: Request, res: Response): Promise<void> {
  const events = await getAllEvents();
  res.status(200).json(successResponse('Events retrieved successfully', events));
}
