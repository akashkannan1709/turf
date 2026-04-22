import { useState, useEffect } from "react";
import axiosInstance from "../useAxiosInstance";

const useOwnerDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalBookings: 0,
    activeBookings: 0,
    cancelledBookings: 0,
    refundAmount: 0,
    netRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [summaryResponse, ownerDashboardResponse] = await Promise.all([
          axiosInstance.get("/api/bookings/summary"),
          axiosInstance.get("/api/owner/dashboard"),
        ]);

        setDashboardData({
          ...summaryResponse.data,
          refundAmount: ownerDashboardResponse.data?.revenue?.refundAmount || 0,
          netRevenue: ownerDashboardResponse.data?.revenue?.netRevenue || 0,
        });
        setLoading(false);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to fetch dashboard data");
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return { dashboardData, loading, error };
};

export default useOwnerDashboard;
