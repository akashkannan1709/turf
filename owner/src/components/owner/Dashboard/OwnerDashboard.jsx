import CountUp from "react-countup";
import { PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";
import useOwnerDashboard from "@hooks/owner/useOwnerDashboard";
import DashboardSkeleton from "./DashboardSkeleton";

const OwnerDashboard = () => {
  const { dashboardData, loading, error } = useOwnerDashboard();

  if (loading) return <DashboardSkeleton />;
  if (error) return <div className="alert alert-error shadow-lg">{error}</div>;

  const { totalBookings, activeBookings, cancelledBookings, refundAmount, netRevenue } = dashboardData;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-base-content">Reception Dashboard</h1>
        <Link
          to="/owner/offline-bookings"
          className="btn rounded-full border-none bg-primary px-7 text-white shadow-lg shadow-emerald-200 hover:bg-primary-focus"
        >
          <PlusCircle size={18} /> Add Booking
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6">
        <StatCard title="Total Bookings" value={totalBookings} icon="Bookings" />
        <StatCard title="Active Bookings" value={activeBookings} icon="Active" />
        <StatCard title="Cancelled Bookings" value={cancelledBookings} icon="Cancelled" />
        <StatCard title="Refund Amount" value={refundAmount} icon="Refund" prefix="Rs. " />
        <StatCard title="Net Revenue" value={netRevenue} icon="Net" prefix="Rs. " />
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, prefix = "" }) => (
  <div className="bg-base-100 p-6 rounded-2xl shadow-sm border border-base-300 relative overflow-hidden">
    <div className="flex items-center justify-between mb-4">
      <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
        {icon}
      </span>
    </div>
    <h2 className="text-sm font-medium text-base-content/60 uppercase tracking-wider">{title}</h2>
    <p className="text-3xl font-black mt-1">
      {prefix}
      <CountUp end={value || 0} duration={2} separator="," />
    </p>
  </div>
);

export default OwnerDashboard;
