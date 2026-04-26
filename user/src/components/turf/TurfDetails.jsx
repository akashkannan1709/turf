import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import useTurfData from "../../hooks/useTurfData";
import TurfDetailsSkeleton from "../ui/TurfDetailsSkeleton";
import { MapPin, Clock, Activity, IndianRupee, ChevronDown, ChevronUp } from "lucide-react";

const TurfDetails = () => {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading, turfs, refetch } = useTurfData();
  const [isRefundPolicyOpen, setIsRefundPolicyOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Refetch turf data whenever the turf ID changes
    if (refetch) {
      refetch();
    }
  }, [id, refetch]);

  if (loading) {
    return <TurfDetailsSkeleton />;
  }

  const turf = turfs.find((t) => t._id === id);

  if (!turf) {
    return (
      <div className="alert alert-warning shadow-lg">
        <div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="stroke-current flex-shrink-0 h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span>Turf not found</span>
        </div>
      </div>
    );
  }

  const handleReservation = () => {
    if (isLoggedIn) {
      navigate(`/auth/reserve/${id}`);
    } else {
      navigate(`/login`);
    }
  };
  const sportTypes = turf.sportTypes || [];

  return (
    <div className="container mx-auto px-4 py-8 mt-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-slide-in-left">
        <div className="bg-base-100 shadow-xl rounded-lg overflow-hidden">
          <div className="relative h-96">
            <img
              src={turf.image || "/banner-1.png"}
              alt={turf.name}
              className="w-full h-full object-cover"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
              <h2 className="text-3xl font-bold text-white">{turf.name}</h2>
              <a href="https://maps.app.goo.gl/hDJ5au5E8uSxJTU26" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 text-white hover:text-blue-300 transition-colors w-fit cursor-pointer">
                <MapPin className="w-4 h-4" />
                <p className="text-sm">{turf.location}</p>
              </a>
            </div>
          </div>
        </div>
        <div className="bg-base-100 shadow-xl rounded-lg p-6">
          <p className="text-lg mb-6">{turf.description}</p>
          <div className="grid grid-cols-2 gap-6 mb-6">
            <InfoItem
              icon={<Activity />}
              label="Sports"
              value={sportTypes.join(", ")}
            />
            <InfoItem
              icon={<Clock />}
              label="Open Time"
              value={turf.openTime}
            />
            <InfoItem
              icon={<Clock />}
              label="Close Time"
              value={turf.closeTime}
            />
          </div>
          
          {/* Pricing Structure */}
          <div className="bg-base-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-3 text-sm">Pricing by Time Slot</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-base-100 p-2 rounded">
                <p className="opacity-70 text-xs">Weekday Morning</p>
                <p className="font-bold">₹{turf.pricing?.weekdayMorning || turf.pricePerHour} (6am-5pm)</p>
              </div>
              <div className="bg-base-100 p-2 rounded">
                <p className="opacity-70 text-xs">Weekday Evening</p>
                <p className="font-bold">₹{turf.pricing?.weekdayEvening || turf.pricePerHour} (6pm-11pm)</p>
              </div>
              <div className="bg-base-100 p-2 rounded">
                <p className="opacity-70 text-xs">Weekend Morning</p>
                <p className="font-bold">₹{turf.pricing?.weekendMorning || turf.pricePerHour} (6am-5pm)</p>
              </div>
              <div className="bg-base-100 p-2 rounded">
                <p className="opacity-70 text-xs">Weekend Evening</p>
                <p className="font-bold">₹{turf.pricing?.weekendEvening || turf.pricePerHour} (6pm-11pm)</p>
              </div>
            </div>
          </div>
          <div className="bg-base-200 rounded-lg p-4 mb-6">
            <button 
              className="w-full flex items-center justify-between font-semibold text-sm cursor-pointer"
              onClick={() => setIsRefundPolicyOpen(!isRefundPolicyOpen)}
            >
              <span>Refund Policy</span>
              {isRefundPolicyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {isRefundPolicyOpen && (
              <div className="mt-4">
                <h3 className="font-semibold mb-4 text-sm">Terms & Conditions – Turf Booking Refund Policy</h3>
                <div className="space-y-4 text-xs opacity-80">
                  <div>
                    <p className="font-bold">1. Cancellation Policy</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>Users are eligible for a full (100%) refund if the booking is cancelled at least 3 hours prior to the scheduled time slot.</li>
                  <li>Cancellations made between 1 hour and 3 hours before the scheduled slot will be eligible for a 70% refund of the booking amount.</li>
                  <li>No refunds will be provided for cancellations made within 1 hour of the scheduled time slot.</li>
                </ul>
              </div>

              <div>
                <p className="font-bold">2. Rescheduling Due to Weather</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>In case of unfavorable weather conditions (e.g., rain), users are eligible to reschedule their booking at no additional cost.</li>
                  <li>Rescheduling is subject to availability of slots.</li>
                  <li>For rescheduling requests, users must contact the turf management directly.</li>
                </ul>
              </div>

              <div>
                <p className="font-bold">3. Refund Processing</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>Approved refunds will be processed within 5–7 business days to the original mode of payment.</li>
                  <li>Any transaction or payment gateway charges may be deducted, if applicable.</li>
                </ul>
              </div>

              <div>
                <p className="font-bold">4. No-Show Policy</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>Failure to attend the booked slot without prior cancellation will be considered a no-show, and no refund will be issued.</li>
                </ul>
              </div>

              <div>
                <p className="font-bold">5. Modification of Booking</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>Booking modifications (date/time changes) are subject to availability and must comply with the cancellation time rules mentioned above.</li>
                </ul>
              </div>

              <div>
                <p className="font-bold">6. Platform Rights</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>The turf management reserves the right to cancel or reschedule bookings due to maintenance, safety concerns, or unforeseen circumstances. In such cases, users will be offered a full refund or alternative slot.</li>
                </ul>
              </div>

              <div>
                <p className="font-bold">7. Acceptance of Terms</p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>By confirming a booking, the user agrees to abide by the above refund and cancellation terms.</li>
                </ul>
              </div>

              <hr className="my-3 border-base-300" />
              
              <p className="italic text-[10px] opacity-70">
                Note: These terms are subject to change without prior notice. Users are advised to review the policy periodically.
              </p>
                </div>
              </div>
            )}
            </div>
          
          <div className="card-actions">
            <button
              className="btn btn-lg w-full bg-green-500 text-white hover:bg-gray-700  border-none"
              onClick={handleReservation}
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-center space-x-3">
    <div className="bg-primary bg-opacity-10 p-3 rounded-full">
      {React.cloneElement(icon, { className: "w-6 h-6 text-primary" })}
    </div>
    <div>
      <p className="text-sm font-semibold text-gray-500">{label}</p>
      <p className="text-lg font-medium">{value}</p>
    </div>
  </div>
);

export default TurfDetails;
