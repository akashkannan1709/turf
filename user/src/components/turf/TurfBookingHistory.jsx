import { Clock, MapPin, IndianRupee, Calendar, Hash, Trash2, CheckCircle } from "lucide-react";
import useBookingHistory from "../../hooks/useBookingHistory";
import TurfBookingHistorySkeleton from "../../components/ui/TurfBookingHistorySkeleton";
import axiosInstance from "../../hooks/useAxiosInstance";
import { useState } from "react";
import toast from "react-hot-toast";

const TurfBookingHistory = () => {
  const { loading, bookings, fetchBookings } = useBookingHistory();
  const [cancelling, setCancelling] = useState(null);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    
    try {
      setCancelling(bookingId);
      await axiosInstance.post(`/api/user/bookings/${bookingId}/cancel`);
      toast.success("Booking cancelled successfully");
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancelling(null);
    }
  };

  if (loading) {
    return <TurfBookingHistorySkeleton />;
  }

  return (
    <div className="container mx-auto p-4 bg-base-200 min-h-screen mt-10 mb-20">
      <h1 className="text-3xl font-bold text-center mb-8">
        Your Turf Booking History
      </h1>
      <div className="space-y-6 mx-auto lg:w-1/2">
        {bookings.map((booking) => (
          <div
            key={booking._id}
            className="card bg-base-100 shadow-xl animate-bounce-fade-in"
          >
            <div className="card-body ">
              <div className="flex justify-between items-start gap-2">
                <h2 className="card-title text-2xl mb-4">{booking.turf.name}</h2>
                <div className="flex gap-2 flex-wrap">
                  <div className="badge badge-warning font-bold text-sm">
                    <Hash size={14} className="mr-1" />
                    {booking.bookingId || `ID-${booking._id.toString().slice(-6).toUpperCase()}`}
                  </div>
                  {booking.status === 'cancelled' && (
                    <div className="badge badge-error font-bold text-sm">
                      CANCELLED
                    </div>
                  )}
                  {booking.status === 'cancelled' && booking.refunded && (
                    <div className="badge badge-success font-bold text-sm">
                      <CheckCircle size={12} className="mr-1" />
                      REFUNDED
                    </div>
                  )}
                  {booking.sport && (
                    <div className="badge badge-info font-bold text-sm">{booking.sport}</div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="flex items-center">
                    <MapPin className="mr-2" /> {booking.turf.name}
                  </p>
                  <p className="flex items-center">
                    <Calendar className="mr-2" /> {booking.timeSlot.date}
                  </p>
                  <p className="flex items-center">
                    <Clock className="mr-2" />{" "}
                    {booking.timeSlot.formattedStartTime} -{" "}
                    {booking.timeSlot.formattedEndTime}
                  </p>
                  {booking.totalPrice > 0 && (
                    <p className="flex items-center">
                      <IndianRupee className="mr-2" />
                      {booking.totalPrice}
                    </p>
                  )}
                  {booking.bookingType === 'offline' && (
                    <p className="badge badge-info">Offline Booking</p>
                  )}
                </div>
                {booking.bookingType === 'online' && booking.qrCode && (
                  <div className="flex flex-col justify-center items-center">
                    <img
                      src={booking.qrCode}
                      alt="Booking QR Code"
                      className="w-32 h-32 mb-2"
                    />
                    <p className="text-sm text-gray-500">Scan for details</p>
                  </div>
                )}
              </div>
              <div className="flex justify-center mt-4">
                {booking.status === 'active' && (
                  <button
                    className="btn bg-red-400 text-black"
                    onClick={() => handleCancelBooking(booking._id)}
                    disabled={cancelling === booking._id}
                  > Cancel Order
                    {cancelling === booking._id ? "Cancelling..." : <Trash2 size={18} />}
                  </button>
                )}
                {booking.status === 'cancelled' && (
                  <div className="btn btn-error btn-outline btn-disabled opacity-60 cursor-not-allowed">
                    <Trash2 size={18} />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TurfBookingHistory;
