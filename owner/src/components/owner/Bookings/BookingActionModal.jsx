import { CalendarClock, Trash2, X } from "lucide-react";
import { useState } from "react";

const BookingActionModal = ({
  booking,
  isSubmitting,
  onClose,
  onCancelBooking,
  onRescheduleBooking,
}) => {
  const [mode, setMode] = useState("choice");
  const [form, setForm] = useState({
    selectedTurfDate: "",
    startTime: "",
    endTime: "",
  });

  if (!booking) return null;

  const updateForm = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const submitReschedule = (event) => {
    event.preventDefault();
    onRescheduleBooking(booking.id, form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-base-100 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-300 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold">Manage Booking</h2>
            <p className="text-sm opacity-70">{booking.bookingId || booking.id}</p>
          </div>
          <button className="btn btn-ghost btn-sm btn-circle" onClick={onClose} disabled={isSubmitting}>
            <X size={18} />
          </button>
        </div>

        {mode === "choice" ? (
          <div className="space-y-3 p-5">
            <button
              className="btn btn-error w-full justify-start"
              onClick={() => onCancelBooking(booking.id)}
              disabled={isSubmitting}
            >
              {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : <Trash2 size={18} />}
              Cancel Booking
            </button>
            <button
              className="btn btn-primary w-full justify-start"
              onClick={() => setMode("reschedule")}
              disabled={isSubmitting}
            >
              <CalendarClock size={18} />
              Reschedule
            </button>
          </div>
        ) : (
          <form className="space-y-4 p-5" onSubmit={submitReschedule}>
            <label className="form-control">
              <span className="label-text mb-1">Date</span>
              <input
                type="date"
                name="selectedTurfDate"
                className="input input-bordered"
                value={form.selectedTurfDate}
                onChange={updateForm}
                required
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="form-control">
                <span className="label-text mb-1">Start</span>
                <input
                  type="time"
                  name="startTime"
                  className="input input-bordered"
                  value={form.startTime}
                  onChange={updateForm}
                  required
                />
              </label>
              <label className="form-control">
                <span className="label-text mb-1">End</span>
                <input
                  type="time"
                  name="endTime"
                  className="input input-bordered"
                  value={form.endTime}
                  onChange={updateForm}
                  required
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => setMode("choice")} disabled={isSubmitting}>
                Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting && <span className="loading loading-spinner loading-sm" />}
                Save
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingActionModal;
