import useOwnerBookings from "@hooks/owner/useOwnerBookings";
import BookingsSkeleton from "./BookingsSkeleton";
import { format } from "date-fns";
import { IndianRupee, Search, Trash2, Phone, MapPin, Hash } from "lucide-react";
import Avatar from "react-avatar";
import { useState, useMemo } from "react";
import axiosInstance from "@hooks/useAxiosInstance";
import toast from "react-hot-toast";
import BookingActionModal from "./BookingActionModal";

const OwnerBookings = () => {
  const {
    bookings,
    loading,
    error,
    filterDays,
    setFilterDays,
    fetchBookings,
  } = useOwnerBookings();

  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const formatTime = (booking) => {
    // Use pre-formatted time from backend
    if (booking.startTimeFormatted && typeof booking.startTimeFormatted === 'string') {
      return booking.startTimeFormatted.trim();
    }
    // Fallback: just format the date as-is without timezone adjustment
    try {
      if (!booking.startTime) return "N/A";
      const dateObj = new Date(booking.startTime);
      const hours = dateObj.getHours();
      const minutes = dateObj.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      const minutesStr = String(minutes).padStart(2, '0');
      const hourStr = String(hour12).padStart(2, '0');
      return `${hourStr}:${minutesStr} ${ampm}`;
    } catch (err) {
      console.error("Error formatting time:", err);
      return "N/A";
    }
  };

  const formatEndTime = (booking) => {
    // Use pre-formatted end time from backend
    if (booking.endTimeFormatted && typeof booking.endTimeFormatted === 'string') {
      return booking.endTimeFormatted.trim();
    }
    // Fallback: calculate end time (start + duration hours)
    try {
      if (!booking.startTime) return "N/A";
      const dateObj = new Date(booking.startTime);
      const duration = booking.duration || 1;
      dateObj.setHours(dateObj.getHours() + duration);
      
      const hours = dateObj.getHours();
      const minutes = dateObj.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      const minutesStr = String(minutes).padStart(2, '0');
      const hourStr = String(hour12).padStart(2, '0');
      return `${hourStr}:${minutesStr} ${ampm}`;
    } catch (err) {
      console.error("Error formatting end time:", err);
      return "N/A";
    }
  };

  const filteredBookings = useMemo(() => {
    if (!searchTerm.trim()) return bookings;
    const term = searchTerm.toLowerCase();
    return bookings.filter((booking) => {
      return (
        booking.userName.toLowerCase().includes(term) ||
        booking.turfName.toLowerCase().includes(term) ||
        (booking.bookingId && booking.bookingId.toLowerCase().includes(term)) ||
        (booking.eventName && booking.eventName.toLowerCase().includes(term)) ||
        (booking.customerContact && booking.customerContact.toLowerCase().includes(term))
      );
    });
  }, [bookings, searchTerm]);

  const getStatusBadgeClass = (status) => {
    const normalizedStatus = status || "confirmed";
    if (normalizedStatus === "cancelled" || normalizedStatus === "refunded") return "badge-error";
    if (normalizedStatus === "completed") return "badge-success";
    if (normalizedStatus === "rescheduled") return "badge-info";
    if (normalizedStatus === "pending") return "badge-warning";
    return "badge-primary";
  };

  const closeActionModal = () => {
    if (!deletingId) setSelectedBooking(null);
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      setDeletingId(bookingId);
      const booking = bookings.find((b) => b.id === bookingId);
      if (booking.bookingType === "Manual") {
        await axiosInstance.delete(`/api/owner/bookings/manual/${bookingId}`);
      } else {
        await axiosInstance.patch(`/api/bookings/${bookingId}/cancel`);
      }
      await fetchBookings();
      setSelectedBooking(null);
      toast.success("Booking cancelled");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error cancelling booking");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRescheduleBooking = async (bookingId, payload) => {
    try {
      setDeletingId(bookingId);
      const booking = bookings.find((b) => b.id === bookingId);

      if (booking.bookingType === "Manual") {
        await axiosInstance.patch("/api/owner/bookings/reschedule", {
          bookingId,
          bookingType: booking.bookingType,
          ...payload,
        });
      } else {
        await axiosInstance.patch(`/api/bookings/${bookingId}/reschedule`, payload);
      }

      await fetchBookings();
      setSelectedBooking(null);
      toast.success("Booking rescheduled");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error rescheduling booking");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <BookingsSkeleton />;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div className="p-2 md:p-6 bg-base-200 min-h-screen max-w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl md:text-3xl font-bold mb-4 text-primary">Bookings</h1>

        {/* Search & Stats Bar - Simplified for Mobile */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col md:flex-row gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search..."
                className="input input-bordered w-full pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-3 opacity-50" size={18} />
            </div>
            <select
              className="select select-bordered"
              value={filterDays}
              onChange={(e) => setFilterDays(Number(e.target.value))}
            >
              <option value={7}>7 Days</option>
              <option value={30}>30 Days</option>
            </select>
          </div>
        </div>

        {/* MOBILE VIEW: Card List */}
        <div className="lg:hidden space-y-4">
          {filteredBookings.map((booking) => (
            <div key={booking.id} className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Avatar name={booking.userName} size="32" round={true} />
                    <div>
                      <h3 className="font-bold text-sm leading-tight">{booking.userName}</h3>
                      <p className="text-xs opacity-60 flex items-center gap-1">
                        <MapPin size={10} /> {booking.turfName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="badge badge-sm badge-warning font-bold mb-1">
                      <Hash size={12} className="mr-0.5" />
                      {booking.bookingId || `ID-${booking.id.toString().slice(-6).toUpperCase()}`}
                    </div>
                    <br />
                    <span className={`badge badge-sm ${booking.bookingType === "Manual" ? "badge-warning" : "badge-success"} mr-1`}>
                      {booking.bookingType}
                    </span>
                    <span className={`badge badge-sm capitalize ${getStatusBadgeClass(booking.status)}`}>
                      {booking.status || "confirmed"}
                    </span>
                    {booking.sport && booking.sport !== "N/A" && <span className="badge badge-sm badge-info">{booking.sport}</span>}
                    {booking.eventName && <span className="badge badge-sm badge-accent ml-1">{booking.eventName}</span>}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div className="bg-base-200 p-2 rounded">
                    <p className="opacity-50">Date</p>
                    <p className="font-medium">{format(new Date(booking.startTime), "dd MMM yyyy")}</p>
                  </div>
                  <div className="bg-base-200 p-2 rounded">
                    <p className="opacity-50">Time</p>
                    <p className="font-medium">{formatTime(booking)}</p>
                  </div>
                  {booking.customerContact && (
                    <div className="bg-base-200 p-2 rounded">
                      <p className="opacity-50 flex items-center gap-1"><Phone size={12} />Contact</p>
                      <p className="font-medium">{booking.customerContact}</p>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center">
                   <div className="font-bold text-primary flex items-center">
                     <IndianRupee size={14} /> {booking.totalPrice}
                   </div>
                   <button 
                    onClick={() => setSelectedBooking(booking)}
                    className="btn btn-error btn-xs btn-outline"
                    disabled={deletingId === booking.id}
                   >
                    {deletingId === booking.id ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      "Manage"
                    )}
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* DESKTOP VIEW: Table */}
        <div className="hidden lg:block overflow-x-auto bg-base-100 rounded-lg shadow-xl">
          <table className="table w-full">
            <thead>
              <tr className="bg-base-300/50">
                <th>Booking ID</th>
                <th>User</th>
                <th>Turf</th>
                <th>Sport / Event</th>
                <th>Date</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Contact</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="hover">
                  <td>
                    <span className="badge badge-warning font-bold">
                      <Hash size={12} className="mr-1" />
                      {booking.bookingId || `ID-${booking.id.toString().slice(-6).toUpperCase()}`}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Avatar name={booking.userName} size="32" round={true} />
                      <span className="font-bold">{booking.userName}</span>
                    </div>
                  </td>
                  <td>{booking.turfName}</td>
                  <td>
                    {booking.sport && booking.sport !== "N/A" && <span className="badge badge-info badge-sm">{booking.sport}</span>}
                    {booking.eventName && (
                      <div className="mt-1 text-xs font-semibold text-base-content/70">{booking.eventName}</div>
                    )}
                  </td>
                  <td>
                    <p className="font-medium text-sm">{format(new Date(booking.startTime), "dd MMM yyyy")}</p>
                  </td>
                  <td>
                    <p className="font-medium text-sm text-primary">{formatTime(booking)}</p>
                  </td>
                  <td>
                    <p className="font-medium text-sm text-primary">{formatEndTime(booking)}</p>
                  </td>
                  <td>
                    {booking.customerContact ? (
                      <a href={`tel:${booking.customerContact}`} className="font-medium text-sm link link-primary flex items-center gap-1">
                        <Phone size={14} />{booking.customerContact}
                      </a>
                    ) : (
                      <span className="text-sm opacity-50">N/A</span>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-ghost badge-sm">{booking.paymentMethod}</span>
                  </td>
                  <td>
                    <span className={`badge badge-sm capitalize ${getStatusBadgeClass(booking.status)}`}>
                      {booking.status || "confirmed"}
                    </span>
                  </td>
                  <td className="font-bold">₹{booking.totalPrice}</td>
                  <td>
                    <button 
                      onClick={() => setSelectedBooking(booking)}
                      className="btn btn-ghost btn-sm text-error"
                      disabled={deletingId === booking.id}
                      title="Manage booking"
                    >
                      {deletingId === booking.id ? (
                        <span className="loading loading-spinner loading-xs"></span>
                      ) : (
                        <Trash2 size={20} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <BookingActionModal
        booking={selectedBooking}
        isSubmitting={Boolean(deletingId)}
        onClose={closeActionModal}
        onCancelBooking={handleCancelBooking}
        onRescheduleBooking={handleRescheduleBooking}
      />
    </div>
  );
};

export default OwnerBookings;
