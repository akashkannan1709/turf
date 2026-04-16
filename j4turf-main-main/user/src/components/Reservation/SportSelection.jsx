const SportSelection = ({ sports, selectedSport, handleSportChange }) => {
  if (!sports || sports.length === 0) return null;

  const getSportLabel = (sport) =>
    sport?.toLowerCase() === "tennis" ? "Volleyball" : sport;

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
    </div>
  );
};

export default SportSelection;
