import { Schema, model } from 'mongoose';

export interface Event {
  title: string;
  date: Date;
  totalSeats: number;
  availableSeats: number;
}

const eventSchema = new Schema<Event>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      default: function (this: Event) {
        return this.totalSeats;
      },
    },
  },
  { timestamps: true },
);

export const EventModel = model<Event>('Event', eventSchema);
