import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DateSelection from "./DateSelection";
import TimeSelection from "./TimeSelection";
import ReservationSummary from "./ReservationSummary";
import SportSelection from "./SportSelection";
import useReservation from "../../hooks/useReservation";
import useTurfData from "../../hooks/useTurfData";
import ReservationSkeleton from "../ui/ReservationSkeleton";

const Reservation = () => {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const {
    selectedDate,
    selectedStartTime,
    selectedEndTime,
    duration,
    availableTimes,
    timeSlots,
    pricePerHour,
    handleDateChange,
    handleTimeSelection,
    isTimeSlotBooked,
    confirmReservation,
    loading,
  } = useReservation();

  const { turfs } = useTurfData();
  const turf = turfs?.find((t) => t._id === id);
  const [selectedSport, setSelectedSport] = useState("");

  if (loading) return <ReservationSkeleton />;

  return (
    <div className="container mx-auto px-4 py-8 mt-6 mb-14">
      <h2 className="text-2xl font-bold mb-6">Reserve Turf</h2>
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body p-4 sm:p-6">
          <DateSelection
            selectedDate={selectedDate}
            handleDateChange={handleDateChange}
          />
          <TimeSelection
            availableTimes={availableTimes}
            selectedDate={selectedDate}
            selectedStartTime={selectedStartTime}
            selectedEndTime={selectedEndTime}
            handleTimeSelection={handleTimeSelection}
            isTimeSlotBooked={isTimeSlotBooked}
            timeSlots={timeSlots}
          />
          {selectedStartTime && selectedEndTime && duration > 0 && (
            <ReservationSummary
              selectedDate={selectedDate}
              selectedStartTime={selectedStartTime}
              selectedEndTime={selectedEndTime}
              duration={duration}
              pricePerHour={pricePerHour}
              pricing={timeSlots.pricing}
              selectedSport={selectedSport}
            />
          )}
          <SportSelection
            sports={turf?.sportTypes || []}
            selectedSport={selectedSport}
            handleSportChange={setSelectedSport}
          />
          <div className="mt-6">
            <button
              className="btn w-full relative bg-green-600 text-white hover:bg-gray-700 border-none"
              disabled={
                !selectedStartTime ||
                !selectedEndTime ||
                duration <= 0 ||
                (turf?.sportTypes?.length > 0 && !selectedSport) ||
                loading
              }
              onClick={() => confirmReservation(selectedSport)}
            >
              {loading ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="loading loading-spinner loading-md"></span>
                </span>
              ) : (
                "Confirm Reservation"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reservation;
