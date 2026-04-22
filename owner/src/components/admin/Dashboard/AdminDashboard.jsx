import useDashboardData from "@hooks/admin/useDashboardData";
import StatCard from "./StatCard";
import BookingHistoryChart from "./BookingHistoryChart";
import AdminDashboardSkeleton from "./AdminDashboardSkeleton";
import {
  Users,
  CreditCard,
  UserPlus,
  UserX,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import CountUp from "react-countup";

const AdminDashboard = () => {
  const { data, loading, error, role } = useDashboardData();
  const [selectedTimeRange, setSelectedTimeRange] = useState("30");
  const isAdmin = role === "admin";

  if (loading) {
    return <AdminDashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Error loading dashboard data. Please try again later.</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="min-h-screen bg-base-200 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center lg:text-left">
          {isAdmin ? "Owner Dashboard" : "Reception Dashboard"}
        </h1>

        {isAdmin && (
          <div className="grid gap-6 md:grid-cols-2 mb-8">
            <StatCard title="Total Users" value={data.totalUsers} icon={Users} className="bg-base-100" />
            <StatCard title="Total Bookings" value={data.totalBookings} icon={CreditCard} className="bg-base-100" />
          </div>
        )}

        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <RevenueCard
              tone="blue"
              badge="Total Collected"
              title="Gross Revenue"
              value={data.revenue?.grossRevenue || 0}
              description="Successful paid bookings before refunds"
            />
            <RevenueCard
              tone="red"
              badge="Refunded"
              title="Refund Amount"
              value={data.revenue?.refundAmount || data.revenue?.refundsAmount || 0}
              description="Amount returned for refunded bookings"
            />
            <RevenueCard
              tone="green"
              badge="Net"
              title="Net Revenue"
              value={data.revenue?.netRevenue || 0}
              description="Gross revenue minus total refunds"
            />
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          {!isAdmin && <StatCard title="Total Bookings" value={data.totalBookings || 0} icon={CreditCard} className="bg-base-100" />}
          <StatCard title="Active Bookings" value={data.bookingStats?.activeBookings || 0} icon={CreditCard} className="bg-green-50" />
          <StatCard title="Cancelled Bookings" value={data.bookingStats?.cancelledBookings || 0} icon={UserX} className="bg-red-50" />
          {/* {isAdmin && <StatCard title="Pending Requests" value={data.pendingRequests} icon={UserPlus} className="bg-yellow-50" />}
          {isAdmin && <StatCard title="Rejected Requests" value={data.rejectedRequests} icon={UserX} className="bg-red-50" />} */}
        </div>

        {/* {isAdmin && data.refundBreakdown && data.refundBreakdown.length > 0 && (
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={20} className="text-warning" />
                <h2 className="card-title">Refund Breakdown</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.refundBreakdown.map((item, idx) => (
                  <div key={idx} className="bg-base-200 p-4 rounded-xl">
                    <p className="text-sm font-medium text-base-content/70 capitalize">
                      {item.reason || "unspecified"}
                    </p>
                    <p className="text-2xl font-bold mt-2 text-warning">
                      Rs. {item.totalAmount}
                    </p>
                    <p className="text-xs text-base-content/60 mt-1">
                      {item.count} booking(s)
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )} */}

        {isAdmin && <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title mb-4">Booking History & Revenue Trends</h2>
            <div className="flex justify-end mb-4">
              <select
                className="select select-bordered w-full max-w-xs"
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </div>
            <BookingHistoryChart data={data.bookingHistory.slice(-selectedTimeRange)} />
          </div>
        </div>}
      </div>
    </div>
  );
};

const RevenueCard = ({ tone, badge, title, value, description }) => {
  const toneClasses = {
    blue: "from-blue-50 to-blue-100 border-blue-200 text-blue-700",
    red: "from-red-50 to-red-100 border-red-200 text-red-700",
    green: "from-green-50 to-green-100 border-green-200 text-green-700",
  };

  return (
    <div className={`bg-gradient-to-br ${toneClasses[tone]} p-6 rounded-2xl shadow-sm border`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold bg-white/70 px-2 py-1 rounded-full">
          {badge}
        </span>
      </div>
      <h2 className="text-sm font-medium uppercase tracking-wider">{title}</h2>
      <p className="text-3xl font-black mt-2">
        Rs. <CountUp end={value} duration={2} separator="," />
      </p>
      <p className="text-xs mt-2 opacity-80">{description}</p>
    </div>
  );
};

export default AdminDashboard;
