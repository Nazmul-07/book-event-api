import 'dotenv/config';
import { app } from './app.js';
import { connectToDatabase } from './config/database.js';
import { BookingModel } from './models/booking.model.js';
import { EventModel } from './models/event.model.js';

const port = Number(process.env.PORT ?? 5000);

async function startServer(): Promise<void> {
  await connectToDatabase();
  await Promise.all([EventModel.init(), BookingModel.init()]);

  app.listen(port, () => {
    console.info(`Event Booking API listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start Event Booking API:', error);
  process.exitCode = 1;
});
