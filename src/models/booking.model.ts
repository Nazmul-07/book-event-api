import { Schema, model, Types } from 'mongoose';

export interface Booking {
  event: Types.ObjectId;
  name: string;
  email: string;
}

const bookingSchema = new Schema<Booking>(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true },
);

bookingSchema.index({ event: 1, email: 1 }, { unique: true });

export const BookingModel = model<Booking>('Booking', bookingSchema);
