const SportSelection = ({ sports, selectedSport, handleSportChange, eventName, setEventName }) => {
  if (!sports || sports.length === 0) return null;

  const getSportLabel = (sport) =>
    sport?.toLowerCase() === "tennis" ? "Volleyball" : sport;
  const isEventSport = (sport) => sport?.trim().toLowerCase().includes("event");
  const isEventSelected = isEventSport(selectedSport);

  return (
    <div className="mb-6 animate-fadeIn">
      <h3 className="text-lg font-bold mb-4 text-base-content">Select Your Sport</h3>
      <div className="flex flex-wrap gap-3">
        {sports.map((sport) => {
          const sportLabel = getSportLabel(sport);
          return (
            <button
              key={sport}
              onClick={() => handleSportChange(sportLabel)}
              className={`btn btn-sm h-12 px-6 border-2 rounded-xl transition-all active:scale-95 ${
                selectedSport === sportLabel
                  ? "bg-green-500 border-green-600 text-white hover:bg-green-600"
                  : "bg-transparent border-green-400 text-green-600 hover:bg-green-50"
              }`}
            >
              {sportLabel}
            </button>
          );
        })}
      </div>
      {isEventSelected && (
        <label className="form-control mt-4">
          <span className="label-text font-semibold">Which event?</span>
          <input
            type="text"
            className="input input-bordered w-full"
            value={eventName}
            onChange={(event) => setEventName(event.target.value)}
            placeholder="Example: Birthday match, school tournament"
          />
        </label>
      )}
    </div>
  );
};

export default SportSelection;
