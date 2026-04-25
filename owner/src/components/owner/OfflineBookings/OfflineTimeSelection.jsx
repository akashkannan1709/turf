const OfflineTimeSelection = ({
  availableTimes,
  selectedSlots,
  handleSlotToggle,
  bookedSlots,
  offlineSlots,
  selectedDate,
}) => {
  const isTimeSlotSelected = (time) => {
    return selectedSlots?.includes(time);
  };

  const isTimeSlotBooked = (time) => {
    return bookedSlots?.includes(time);
  };

  const isTimeSlotOffline = (time) => {
    return offlineSlots?.includes(time);
  };

  const formatTo12h = (time24) => {
    if (!time24 || typeof time24 !== 'string') {
      console.error('Invalid time format:', time24);
      return 'Invalid';
    }

    const parts = time24.trim().split(":");
    if (parts.length < 2) {
      console.error('Time format error:', time24);
      return 'Invalid';
    }

    const hour = Number(parts[0]);
    const minute = parts[1] || "00";
    
    if (isNaN(hour)) {
      console.error('Hour is NaN:', parts[0]);
      return 'Invalid';
    }

    const suffix = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12.toString().padStart(2, "0")}:${minute} ${suffix}`;
  };

  const isTimeSlotDisabled = (time) => {
    return isTimeSlotBooked(time) || isTimeSlotOffline(time) || isFinishedSlot(time);
  };

  const isFinishedSlot = (time) => {
    if (!selectedDate) return false;

    const [hour, minute] = time.split(":").map(Number);
    if (Number.isNaN(hour)) return false;

    const slotTime = new Date(selectedDate);
    slotTime.setHours(hour, minute || 0, 0, 0);

    return slotTime <= new Date();
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-3 text-base-content">Select Time Slot</h3>
        <div className="flex flex-wrap gap-3 text-sm text-base-content/70">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-white border border-green-400"></span>
            Available
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-green-500"></span>
            Selected
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-gray-700 border-2 border-gray-800"></span>
            Booked
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-4">
        {availableTimes.map((time) => {
          const selected = isTimeSlotSelected(time);
          const disabled = isTimeSlotDisabled(time);
          const finished = isFinishedSlot(time);

          return (
            <button
              key={time}
              style={{
                backgroundColor: selected ? "#22c55e" : disabled ? "#374151" : "transparent",
                borderColor: selected ? "#16a34a" : disabled ? "#1f2937" : "#4ade80",
                color: selected || disabled ? "white" : "#16a34a",
              }}
              className={`btn btn-sm border-2 transition-colors cursor-${
                disabled ? "not-allowed" : "pointer"
              }`}
              onClick={() => handleSlotToggle(time)}
              disabled={disabled}
            >
              <span className="flex flex-col items-center leading-tight">
                <span>{formatTo12h(time)}</span>
                {finished && <span className="text-[10px] opacity-80">Finished</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OfflineTimeSelection;
