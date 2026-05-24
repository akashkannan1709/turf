import { useEffect, useState } from "react";
import axiosInstance from "@hooks/useAxiosInstance";
import { format } from "date-fns";
import { Calendar, Clock, IndianRupee, Search, Phone, MapPin, Hash, RotateCcw, CheckCircle, Trash2 } from "lucide-react";
import Avatar from "react-avatar";
import toast from "react-hot-toast";

const CancelledBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingRefund, setUpdatingRefund] = useState({});
  const [deletingId, setDeletingId] = useState(null);

  const fetchCancelledBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/owner/bookings/cancelled/all");
      setBookings(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load cancelled bookings");
      console.error("Error fetching cancelled bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCancelledBookings();
  }, []);

  const handleRefundToggle = async (bookingId, currentRefundStatus, bookingType) => {
    setUpdatingRefund(prev => ({ ...prev, [bookingId]: true }));
    try {
      const response = await axiosInstance.post("/api/owner/bookings/refund/update", {
        bookingId,
        isRefunded: !currentRefundStatus,
        bookingType,
      });

      // Update local state
      setBookings(bookings.map(b => 
        b.id === bookingId ? { ...b, refunded: !currentRefundStatus } : b
      ));

      toast.success(response.data.message);
    } catch (err) {
      console.error("Error updating refund status:", err);
      toast.error(err.response?.data?.message || "Failed to update refund status");
    } finally {
      setUpdatingRefund(prev => ({ ...prev, [bookingId]: false }));
    }
  };

  const handleDeleteHistory = async (bookingId, bookingType) => {
    try {
      setDeletingId(bookingId);
      const url = bookingType === "Manual"
        ? `/api/owner/bookings/manual/${bookingId}`
        : `/api/owner/bookings/${bookingId}`;
      await axiosInstance.delete(url);
      
      // Remove from local state
      setBookings(bookings.filter(b => b.id !== bookingId));
      toast.success("History deleted successfully");
    } catch (err) {
      console.error("Error deleting history:", err);
      toast.error(err.response?.data?.message || "Failed to delete history");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const term = searchTerm.toLowerCase();
    return (
      booking.userName.toLowerCase().includes(term) ||
      booking.turfName.toLowerCase().includes(term) ||
      (booking.bookingId && booking.bookingId.toLowerCase().includes(term)) ||
      (booking.customerContact && booking.customerContact.toLowerCase().includes(term))
    );
  });

  const formatTime = (date) => {
    try {
      if (!date) return "N/A";
      const dateObj = new Date(date);
      const hours = dateObj.getHours();
      const minutes = dateObj.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      const hour12 = hours % 12 || 12;
      const minutesStr = String(minutes).padStart(2, "0");
      const hourStr = String(hour12).padStart(2, "0");
      return `${hourStr}:${minutesStr} ${ampm}`;
    } catch (err) {
      return "N/A";
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-base-200 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="loading loading-spinner loading-lg"></div>
            <p className="mt-4">Loading cancelled bookings...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-base-200 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="alert alert-error">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 md:p-6 bg-base-200 min-h-screen max-w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-error">
            <RotateCcw className="inline mr-2" size={28} />
            Cancelled Bookings
          </h1>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by user or turf name..."
              className="input input-bordered w-full pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-3 opacity-50" size={18} />
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="alert alert-info">
            <span>No cancelled bookings found.</span>
          </div>
        ) : (
          <>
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
                        <div className="badge badge-error font-bold mb-1">
                          <Hash size={12} className="mr-0.5" />
                          {booking.bookingId || `ID-${booking.id.toString().slice(-6).toUpperCase()}`}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                      <div className="bg-base-200 p-2 rounded">
                        <p className="opacity-50">Date</p>
                        <p className="font-medium">{booking.startTime !== "N/A" ? format(new Date(booking.startTime), "dd MMM yyyy") : "N/A"}</p>
                      </div>
                      <div className="bg-base-200 p-2 rounded">
                        <p className="opacity-50">Time</p>
                        <p className="font-medium">{formatTime(booking.startTime)}</p>
                      </div>
                      {booking.customerContact && (
                        <div className="bg-base-200 p-2 rounded">
                          <p className="opacity-50 flex items-center gap-1">
                            <Phone size={12} />
                            Contact
                          </p>
                          <p className="font-medium">{booking.customerContact}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center mb-3">
                      <div className="font-bold text-error flex items-center">
                        <IndianRupee size={14} /> {booking.totalPrice}
                      </div>
                      <span className="badge badge-error badge-outline text-xs mr-1">
                        {booking.bookingType}
                      </span>
                      {booking.sport && booking.sport !== "N/A" && <span className="badge badge-info badge-outline text-xs">{booking.sport}</span>}
                      {booking.eventName && <span className="badge badge-accent badge-outline text-xs">{booking.eventName}</span>}
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={booking.refunded}
                          onChange={() => handleRefundToggle(booking.id, booking.refunded, booking.bookingType)}
                          disabled={updatingRefund[booking.id]}
                          className="checkbox checkbox-sm"
                        />
                        <label className="text-sm">
                          {booking.refunded ? (
                            <>
                              <CheckCircle size={14} className="inline mr-1 text-success" />
                              Refunded
                            </>
                          ) : (
                            "Mark as Refunded"
                          )}
                        </label>
                      </div>
                      <button 
                        onClick={() => handleDeleteHistory(booking.id, booking.bookingType)}
                        className="btn btn-error btn-xs btn-outline"
                        disabled={deletingId === booking.id}
                      >
                        {deletingId === booking.id ? "..." : "Delete"}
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
                  <tr className="bg-gradient-to-r from-base-300 to-base-200 text-base-content font-bold">
                    <th>Booking ID</th>
                    <th>User</th>
                    <th>Turf</th>
                      <th>Sport / Event</th>
                    <th>Date</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Contact</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th className="text-center text-lg text-success">✓ Refund Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-base-200 transition-colors">
                      <td>
                        <span className="badge badge-error font-bold">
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
                        <p className="font-medium text-sm">
                          {booking.startTime !== "N/A" ? format(new Date(booking.startTime), "dd MMM yyyy") : "N/A"}
                        </p>
                      </td>
                      <td>
                        <p className="font-medium text-sm">{booking.startTime !== "N/A" ? formatTime(booking.startTime) : "N/A"}</p>
                      </td>
                      <td>
                        <p className="font-medium text-sm">{booking.endTime !== "N/A" ? formatTime(booking.endTime) : "N/A"}</p>
                      </td>
                      <td>
                        {booking.customerContact ? (
                          <a href={`tel:${booking.customerContact}`} className="font-medium text-sm link link-error flex items-center gap-1">
                            <Phone size={14} />
                            {booking.customerContact}
                          </a>
                        ) : (
                          <span className="text-sm opacity-50">N/A</span>
                        )}
                      </td>
                      <td className="font-bold">₹{booking.totalPrice}</td>
                      <td>
                        <span className="badge badge-error badge-outline">
                          {booking.bookingType}
                        </span>
                      </td>
                      <td className={`font-bold text-center ${booking.refunded ? 'bg-success/10' : ''}`}>
                        <div className="flex justify-center">
                          <input
                            type="checkbox"
                            checked={booking.refunded}
                            onChange={() => handleRefundToggle(booking.id, booking.refunded, booking.bookingType)}
                            disabled={updatingRefund[booking.id]}
                            className="checkbox checkbox-lg checkbox-success bg-white border-2 cursor-pointer"
                            title={booking.refunded ? "Mark as not refunded" : "Mark as refunded"}
                          />
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => handleDeleteHistory(booking.id, booking.bookingType)}
                          className="btn btn-ghost btn-sm text-error"
                          disabled={deletingId === booking.id}
                          title="Delete history"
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
          </>
        )}
      </div>
    </div>
  );
};

export default CancelledBookings;
