import { Router } from 'express';
import { createEventHandler, getAllEventsHandler } from './event.controller.js';

export const eventRouter = Router();

eventRouter.post('/', createEventHandler);
eventRouter.get('/', getAllEventsHandler);
