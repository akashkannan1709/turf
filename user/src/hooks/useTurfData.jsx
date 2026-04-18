import { useSelector, useDispatch } from "react-redux";
import { setTurfs, setLoading, setError } from "../redux/slices/turfSlice";
import axiosInstance from "../hooks/useAxiosInstance";
import { useEffect, useCallback, useRef } from "react";

const useTurfData = (enableAutoRefresh = false, refetchInterval = 30000) => {
  const dispatch = useDispatch();
  const { turfs, loading } = useSelector((state) => state.turf);
  const intervalRef = useRef(null);

  const fetchTurfData = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      // Fetch your turf data here
      const response = await axiosInstance.get("/api/user/turf/all");
      const data = await response.data.turfs;
      dispatch(setTurfs(data));
      dispatch(setError(null));
    } catch (err) {
      dispatch(setError(err.message));
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  useEffect(() => {
    fetchTurfData();
  }, [fetchTurfData]);

  // Set up auto-refresh interval if enabled
  useEffect(() => {
    if (enableAutoRefresh) {
      intervalRef.current = setInterval(fetchTurfData, refetchInterval);
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [enableAutoRefresh, refetchInterval, fetchTurfData]);

  return { turfs, loading, refetch: fetchTurfData };
};

export default useTurfData;
