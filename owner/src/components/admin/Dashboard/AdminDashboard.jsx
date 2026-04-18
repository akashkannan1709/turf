import useDashboardData from "@hooks/admin/useDashboardData";
import StatCard from "./StatCard";
import BookingHistoryChart from "./BookingHistoryChart";
import AdminDashboardSkeleton from "./AdminDashboardSkeleton";
import {
  Users,
  Building,
  MapPin,
  CreditCard,
  UserPlus,
  UserX,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import CountUp from "react-countup";

const AdminDashboard = () => {
  const { data, loading, error } = useDashboardData();
  const [selectedTimeRange, setSelectedTimeRange] = useState("30");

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
          Admin Dashboard
        </h1>

        {/* Platform Stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Users"
            value={data.totalUsers}
            icon={Users}
            className="bg-base-100"
          />
          <StatCard
            title="Total Turfs"
            value={data.totalTurfs}
            icon={MapPin}
            className="bg-base-100"
          />
          <StatCard
            title="Total Bookings"
            value={data.totalBookings}
            icon={CreditCard}
            className="bg-base-100"
          />
          <StatCard
            title="Total Owners"
            value={data.totalOwners}
            icon={Building}
            className="bg-base-100"
          />
        </div>

        {/* Revenue Breakdown - Three Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Gross Revenue */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-2xl shadow-sm border border-blue-200 dark:border-blue-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">💰</span>
              <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                Total Collected
              </span>
            </div>
            <h2 className="text-sm font-medium text-blue-600 uppercase tracking-wider">
              Gross Revenue
            </h2>
            <p className="text-3xl font-black mt-2 text-blue-700">
              ₹<CountUp end={data.revenue?.grossRevenue || 0} duration={2} separator="," />
            </p>
            <p className="text-xs text-blue-600 mt-2">
              Total money from all platform bookings
            </p>
          </div>

          {/* Refund Amount */}
          <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 p-6 rounded-2xl shadow-sm border border-red-200 dark:border-red-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">💸</span>
              <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full">
                Refunded
              </span>
            </div>
            <h2 className="text-sm font-medium text-red-600 uppercase tracking-wider">
              Refund Amount
            </h2>
            <p className="text-3xl font-black mt-2 text-red-700">
              ₹<CountUp end={data.revenue?.refundsAmount || 0} duration={2} separator="," />
            </p>
            <p className="text-xs text-red-600 mt-2">
              Money returned (rain/cancellations)
            </p>
          </div>

          {/* Net Revenue */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-6 rounded-2xl shadow-sm border border-green-200 dark:border-green-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">🟢</span>
              <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full">
                Platform Profit
              </span>
            </div>
            <h2 className="text-sm font-medium text-green-600 uppercase tracking-wider">
              Net Revenue
            </h2>
            <p className="text-3xl font-black mt-2 text-green-700">
              ₹<CountUp end={data.revenue?.netRevenue || 0} duration={2} separator="," />
            </p>
            <p className="text-xs text-green-600 mt-2">
              Gross Revenue - Refunds
            </p>
          </div>
        </div>

        {/* Booking Statistics */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Active Bookings"
            value={data.bookingStats?.activeBookings || 0}
            icon={CreditCard}
            className="bg-green-50"
          />
          <StatCard
            title="Cancelled Bookings"
            value={data.bookingStats?.cancelledBookings || 0}
            icon={UserX}
            className="bg-red-50"
          />
          <StatCard
            title="Pending Requests"
            value={data.pendingRequests}
            icon={UserPlus}
            className="bg-yellow-50"
          />
          <StatCard
            title="Rejected Requests"
            value={data.rejectedRequests}
            icon={UserX}
            className="bg-red-50"
          />
        </div>

        {/* Refund Breakdown */}
        {data.refundBreakdown && data.refundBreakdown.length > 0 && (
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
                      {item.reason}
                    </p>
                    <p className="text-2xl font-bold mt-2 text-warning">
                      ₹{item.totalAmount}
                    </p>
                    <p className="text-xs text-base-content/60 mt-1">
                      {item.count} booking(s)
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Booking History Chart */}
        <div className="card bg-base-100 shadow-xl">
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
            <BookingHistoryChart
              data={data.bookingHistory.slice(-selectedTimeRange)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
