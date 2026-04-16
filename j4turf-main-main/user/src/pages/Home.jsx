import { Link } from "react-router-dom";
import Carousel from "../components/common/Carousel";
import Footer from "../components/layout/Footer";
import useTurfData from "../hooks/useTurfData";
import TurfCard from "../components/turf/TurfCard";
import TurfCardSkeleton from "../components/ui/TurfCardSkeleton";
import { useSelector } from "react-redux";
import banner1 from "/banner-1.jpeg"
import banner2 from "/banner-2.jpeg"
import banner3 from "/banner-3.png"
 
const Home = () => {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const { turfs, loading } = useTurfData();
  const slides = [ banner1, banner2, banner3];
  const primaryTurf = turfs[0];


  return (
    <div className="min-h-screen bg-base-100 text-base-content">
      <div className="hero min-h-[70vh] bg-base-200">
        <div className="hero-content flex-col lg:flex-row-reverse">
          <div className="w-full lg:w-[100%]">
            <Carousel slides={slides} />
          </div>
          <div className="w-full lg:w-1/2 animate-zoom-in">
            <h1 className="text-5xl font-bold text-center ">"Play Smart and Book Easy."</h1>
            <p className="py-6 text-center">
              Play at J4 Turf, Pamban. A premium single-venue booking experience with one clear path from discovery to reservation.
            </p>
            <div className="flex justify-center">
              <Link
                to={
                  primaryTurf
                    ? isLoggedIn
                      ? `/auth/turf/${primaryTurf._id}`
                      : `/turf/${primaryTurf._id}`
                    : isLoggedIn
                      ? "/auth/profile"
                      : "/signup"
                }
                className="btn border-none bg-primary text-white hover:bg-primary-focus"
              >
                Book Your Slot
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto  p-4 animate-slide-in-left">
        <div className="grid grid-cols-1">
          {loading
            ? Array.from({ length: 1 }).map((_, index) => (
                <TurfCardSkeleton key={`skeleton-${index}`} />
              ))
            : primaryTurf && <TurfCard key={primaryTurf._id} turf={primaryTurf} />}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Home;
