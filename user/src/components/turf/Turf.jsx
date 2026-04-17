import TurfCard from "./TurfCard.jsx";
import TurfCardSkeleton from "../ui/TurfCardSkeleton.jsx";
import useTurfData from "../../hooks/useTurfData.jsx";

const Turf = () => {
  const { turfs, loading, error } = useTurfData();
  const primaryTurf = turfs[0];

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 ">
      <h1 className="text-3xl font-bold text-center mb-3">Our Turf</h1>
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
