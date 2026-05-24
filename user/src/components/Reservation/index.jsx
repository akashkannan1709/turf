import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DateSelection from "./DateSelection";
import TimeSelection from "./TimeSelection";
import ReservationSummary from "./ReservationSummary";
import SportSelection from "./SportSelection";
import useReservation from "../../hooks/useReservation";
import useTurfData from "../../hooks/useTurfData";
import ReservationSkeleton from "../ui/ReservationSkeleton";
import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";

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
  const [eventName, setEventName] = useState("");
  const [isPrivacyPolicyOpen, setIsPrivacyPolicyOpen] = useState(false);
  const isEventSelected = selectedSport?.trim().toLowerCase().includes("event");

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
              eventName={eventName}
            />
          )}
          <SportSelection
            sports={turf?.sportTypes || []}
            selectedSport={selectedSport}
            handleSportChange={(sport) => {
              setSelectedSport(sport);
              if (!sport?.trim().toLowerCase().includes("event")) setEventName("");
            }}
            eventName={eventName}
            setEventName={setEventName}
          />
          <div className="mt-6 rounded-lg border border-base-300 bg-base-200 p-4">
            <button
              type="button"
              className="flex w-full items-center gap-3 text-left"
              onClick={() => setIsPrivacyPolicyOpen(!isPrivacyPolicyOpen)}
            >
              <div className="rounded-full bg-green-100 p-2 text-green-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-base-content">
                  Privacy Policy
                </h3>
              </div>
              {isPrivacyPolicyOpen ? (
                <ChevronUp className="h-5 w-5 shrink-0 text-base-content/70" />
              ) : (
                <ChevronDown className="h-5 w-5 shrink-0 text-base-content/70" />
              )}
            </button>

            {isPrivacyPolicyOpen && (
              <div className="mt-3 pl-0 sm:pl-14">
                <div className="mt-3 space-y-4 text-xs leading-relaxed text-base-content/80 sm:text-sm">
                  <p>
                    Welcome to J4 Arena. We value your privacy and are committed
                    to protecting your personal information.
                  </p>

                  <div>
                    <p className="font-bold text-base-content">
                      Information We Collect
                    </p>
                    <p className="mt-1">
                      We may collect the following information:
                    </p>
                    <ul className="ml-2 mt-1 list-inside list-disc space-y-1">
                      <li>Name, phone number, and email address</li>
                      <li>
                        Booking details such as date, time slot, and turf
                        selection
                      </li>
                      <li>Payment-related information processed via Razorpay</li>
                    </ul>
                  </div>

                  <div>
                    <p className="font-bold text-base-content">
                      How We Use Information
                    </p>
                    <p className="mt-1">We use the collected data to:</p>
                    <ul className="ml-2 mt-1 list-inside list-disc space-y-1">
                      <li>Confirm and manage turf bookings</li>
                      <li>Process payments securely</li>
                      <li>Communicate booking updates and support</li>
                    </ul>
                  </div>

                  <div>
                    <p className="font-bold text-base-content">
                      Payment Information
                    </p>
                    <p className="mt-1">
                      All payments are securely processed through Razorpay. We
                      do not store any debit/credit card details, UPI
                      credentials, or sensitive payment information on our
                      servers.
                    </p>
                  </div>

                  <div>
                    <p className="font-bold text-base-content">Data Sharing</p>
                    <p className="mt-1">
                      We do not sell or rent your personal data. We may share
                      data only with:
                    </p>
                    <ul className="ml-2 mt-1 list-inside list-disc space-y-1">
                      <li>Payment gateway providers (Razorpay)</li>
                      <li>Legal authorities if required by law</li>
                    </ul>
                  </div>

                  <div>
                    <p className="font-bold text-base-content">Data Security</p>
                    <p className="mt-1">
                      We take reasonable measures to protect your information
                      from unauthorized access or misuse.
                    </p>
                  </div>

                  <div>
                    <p className="font-bold text-base-content">User Rights</p>
                    <p className="mt-1">
                      Users can request access, correction, or deletion of their
                      personal data by contacting us.
                    </p>
                  </div>

                  <div>
                    <p className="font-bold text-base-content">Contact Us</p>
                    <p className="mt-1">
                      If you have any questions, contact us at:
                    </p>
                    <p>Email: jinoj4@gmail.com</p>
                    <p>Phone: 9994960166</p>
                  </div>

                  <p className="font-medium text-base-content">
                    By using our service, you agree to this Privacy Policy.
                  </p>
                </div>
              </div>
            )}
          </div>
          <div className="mt-6">
            <button
              className="btn w-full relative bg-green-600 text-white hover:bg-gray-700 border-none"
              disabled={
                !selectedStartTime ||
                !selectedEndTime ||
                duration <= 0 ||
                (turf?.sportTypes?.length > 0 && !selectedSport) ||
                (isEventSelected && !eventName.trim()) ||
                loading
              }
              onClick={() => confirmReservation(selectedSport, eventName)}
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
