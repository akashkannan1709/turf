import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const TurfCard = ({ turf }) => {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const getSportLabel = (sport) =>
    sport?.toLowerCase() === "tennis" ? "Volleyball" : sport;

  // Support an array of images if available, otherwise fallback to the single image
  // const galleryImages = turf.images?.length > 0 ? turf.images : [turf.image || "/banner-1.png", "turf1.png", "turf2.png", "turf3.png"];

  return (
    <div className="app-premium-card overflow-hidden rounded-[28px] scroll-animate">
      <div className="relative h-56 w-full">
        <img
          src={turf.image || "/banner-1.png"}
          className="h-full w-full object-cover"
          alt={turf.name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/logo1.jpeg";
          }}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 to-transparent px-5 pb-5 pt-12">
          <h2 className="text-left text-3xl font-black text-white">{turf.name}</h2>
        </div>
      </div>
      <div className="px-5 py-6">
        <p className="text-left text-sm leading-6 text-base-content/70">{turf.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {turf.sportTypes.map((sport, index) => (
            <span
              key={index}
              className="rounded-full bg-primary/10 px-3 py-2 text-xs font-semibold text-primary"
            >
              {getSportLabel(sport)}
            </span>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/50">Open Today</p>
            <p className="text-base font-bold text-base-content">{turf.openTime} - {turf.closeTime}</p>
          </div>
          <Link
            to={isLoggedIn ? `/auth/turf/${turf._id}` : `/turf/${turf._id}`}
            className="btn rounded-full border-none bg-primary px-6 text-white hover:bg-primary-focus"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TurfCard;
