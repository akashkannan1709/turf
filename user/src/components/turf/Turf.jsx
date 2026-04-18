import { useState } from "react";
import { RefreshCw } from "lucide-react";
import TurfCard from "./TurfCard.jsx";
import TurfCardSkeleton from "../ui/TurfCardSkeleton.jsx";
import useTurfData from "../../hooks/useTurfData.jsx";

const Turf = () => {
  const { turfs, loading, error, refetch } = useTurfData(true, 30000); // Auto-refresh every 30 seconds
  const [isRefreshing, setIsRefreshing] = useState(false);
  const primaryTurf = turfs[0];

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 ">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-3xl font-bold">Our Turf</h1>
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing || loading}
          className="btn btn-sm btn-ghost gap-2"
          title="Refresh turf details"
        >
          <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
      <p className="mb-8 text-center text-sm text-gray-500">
        One venue. One booking flow. No marketplace browsing.
      </p>
      <div className="grid grid-cols-1 max-w-2xl mx-auto gap-6">
        {loading
          ? Array.from({ length: 1 }).map((_, index) => (
              <TurfCardSkeleton key={`skeleton-${index}`} />
            ))
          : primaryTurf && <TurfCard key={primaryTurf._id} turf={primaryTurf} />}
      </div>
    </div>
  );
};

export default Turf;
