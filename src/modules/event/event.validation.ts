import { z } from 'zod';

export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Title must not be empty'),
    date: z.string().datetime({ offset: true, message: 'Date must be a valid ISO date' }),
    totalSeats: z.number().int().positive('totalSeats must be a positive integer'),
  })
  .strict();

export type CreateEventInput = z.infer<typeof createEventSchema>;
