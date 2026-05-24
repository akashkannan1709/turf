import { format } from "date-fns";
import OneSignalPlayer from "../models/oneSignalPlayer.model.js";
import sendNotification from "../utils/sendNotification.js";

const getBookingWindow = (timeSlot) => {
  if (!timeSlot?.startTime || !timeSlot?.endTime) return "New slot booked";

  return `${format(new Date(timeSlot.startTime), "dd MMM, hh:mm a")} - ${format(new Date(timeSlot.endTime), "hh:mm a")}`;
};

export const notifyBookingCreated = async ({ booking, turf, timeSlot, userName, bookingType = "Online" }) => {
  if (!process.env.ONESIGNAL_APP_ID || !process.env.ONESIGNAL_REST_API_KEY) {
    console.warn("OneSignal is not configured. Skipping booking notification.");
    return;
  }

  const ownerId = turf?.owner?.toString();
  const recipients = await OneSignalPlayer.find({
    $or: [
      { role: "admin" },
      { role: "reception" },
      ...(ownerId ? [{ role: "owner", actorId: ownerId }] : []),
    ],
  }).lean();

  const playerIds = [...new Set(recipients.map((recipient) => recipient.playerId).filter(Boolean))];
  if (!playerIds.length) return;

  const title = "New slot booked";
  const eventDetail = booking?.eventName ? ` for ${booking.eventName}` : "";
  const body = `${userName || "A customer"} booked ${turf?.name || "a turf"}${eventDetail} (${getBookingWindow(timeSlot)})`;
  const data = {
    type: "booking_created",
    bookingId: String(booking?._id || ""),
    bookingCode: String(booking?.bookingId || ""),
    bookingType,
    turfId: String(turf?._id || ""),
  };

  await Promise.all(playerIds.map((playerId) => sendNotification(playerId, title, body, data)));
};
