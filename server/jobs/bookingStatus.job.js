import { completeExpiredBookings } from "../services/bookingStatus.service.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const startBookingStatusJob = () => {
  const run = async () => {
    try {
      // Automatically complete bookings once their slot has ended.
      await completeExpiredBookings();
    } catch (error) {
      console.error("Booking status job failed:", error);
    }
  };

  run();
  return setInterval(run, FIFTEEN_MINUTES);
};
