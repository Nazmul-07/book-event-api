import { z } from 'zod';

export const bookingParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'A valid event ID is required'),
});

export const createBookingSchema = z
  .object({
    name: z.string().trim().min(1, 'Name must not be empty'),
    email: z.string().trim().email('A valid email is required').toLowerCase(),
  })
  .strict();

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
