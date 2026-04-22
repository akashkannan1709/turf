import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../useAxiosInstance";

const useDashboardData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const role = useSelector((state) => state?.auth?.role);

  const fetchData = async () => {
    try {
      const [dashboardResponse, summaryResponse, revenueResponse] = await Promise.all([
        axiosInstance.get("/api/admin/dashboard"),
        axiosInstance.get("/api/bookings/summary"),
        role === "admin" ? axiosInstance.get("/api/admin/revenue") : Promise.resolve({ data: null }),
      ]);

      setData({
        ...dashboardResponse.data,
        totalBookings: summaryResponse.data.totalBookings,
        bookingStats: {
          activeBookings: summaryResponse.data.activeBookings,
          cancelledBookings: summaryResponse.data.cancelledBookings,
        },
        revenue: revenueResponse.data,
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  return { data, loading, error, role };
};

export default useDashboardData;
