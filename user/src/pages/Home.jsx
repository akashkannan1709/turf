import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Carousel from "../components/common/Carousel";
import useTurfData from "../hooks/useTurfData";
import TurfCard from "../components/turf/TurfCard";
import TurfCardSkeleton from "../components/ui/TurfCardSkeleton";
import { useSelector } from "react-redux";
import axiosInstance from "../hooks/useAxiosInstance";
import openingSlide from "/slide-opening.jpeg";
import banner1 from "/banner-1.png"
import banner2 from "/banner-2.png"
import banner3 from "/banner-3.png"
 
const defaultSlides = [
  { _id: "default-opening", image: openingSlide },
  { _id: "default-banner-1", image: banner1 },
  { _id: "default-banner-2", image: banner2 },
  { _id: "default-banner-3", image: banner3 },
];

const Home = () => {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const { turfs, loading } = useTurfData();
  const [homeSlides, setHomeSlides] = useState(defaultSlides);
  const [slideDurationSeconds, setSlideDurationSeconds] = useState(10);
  const primaryTurf = turfs[0];
  const amenities = [
    { title: "Artificial Turf", image: "/turf.png" },
    { title: "Flood Light", image: "/Floodlight.png" },
    { title: "Purified Water", image: "/water.png" },
    { title: "Washroom", image: "/washroom.png" },
    { title: "Parking", image: "/parking.png" },
    { title: "Cafe", image: "/Cafe.png" },
    { title: "Changing Room", image: "/changing room.png" },
    { title: "Sport Equipments", image: "/equiment.jpeg" },
  ];

  useEffect(() => {
    let isMounted = true;

    const fetchHomeSlides = async () => {
      try {
        const response = await axiosInstance.get("/api/user/turf/home-slides");
        const slides = (response.data?.slides || []).slice(0, 5);
        const hiddenDefaultSlideIds = response.data?.settings?.hiddenDefaultSlideIds || [];
        const activeDefaultSlides = defaultSlides.filter(
          (slide) => !hiddenDefaultSlideIds.includes(slide._id)
        );
        if (isMounted) {
          setHomeSlides([...activeDefaultSlides, ...slides].slice(0, 5));
        }
        if (isMounted && response.data?.settings?.durationSeconds) {
          setSlideDurationSeconds(response.data.settings.durationSeconds);
        }
      } catch (error) {
        console.error("Unable to load home slides:", error);
      }
    };

    fetchHomeSlides();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-base-100 text-base-content">
      <div className="hero min-h-[74vh] max-w-full overflow-hidden px-4 pt-0 md:px-6">
        <div className="hero-content w-full max-w-full flex-col gap-6 overflow-hidden px-0 lg:flex-row-reverse lg:items-center lg:gap-10">
          <div className="w-full max-w-full lg:w-[56%]">
            <Carousel slides={homeSlides} durationSeconds={slideDurationSeconds} />
          </div>
          <div className="w-full max-w-full animate-zoom-in lg:w-[44%]">
            <p className="mb-3 text-left text-xs font-bold uppercase tracking-[0.28em] text-emerald-700">
              Play Smart And Book Easy
            </p>
            <h1 className="max-w-full text-left text-5xl font-black leading-tight text-base-content md:text-6xl">J4 Arena</h1>
            <p className="max-w-full break-words py-6 text-left text-base leading-7 text-base-content/70">
              Play your game at J4 Turf, Pamban Premium artificial turf with top facilities Book your slot anytime, hassle-free.
            </p>
            <div className="flex justify-center lg:justify-start">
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
                className="btn rounded-full border-none bg-primary px-7 text-white shadow-lg shadow-emerald-200 hover:bg-primary-focus"
              >
                Book Your Slot
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto space-y-10 p-4 animate-slide-in-left md:px-6">
        <div className="grid grid-cols-1">
          {loading
            ? Array.from({ length: 1 }).map((_, index) => (
                <TurfCardSkeleton key={`skeleton-${index}`} />
              ))
            : primaryTurf && <TurfCard key={primaryTurf._id} turf={primaryTurf} />}
        </div>
        <section id="amenities" className="pb-8">
          <div className="mb-5">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-emerald-700">
                Experience Our
              </p>
              <h2 className="text-3xl font-black text-base-content">Premium Amenities</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {amenities.map((amenity) => (
              <div
                key={amenity.title}
                className="app-premium-card rounded-[28px] p-4 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative mb-4 flex min-h-[120px] items-center justify-center overflow-hidden rounded-[24px] bg-base-200/70">
                  <div className="absolute inset-x-3 bottom-2 top-5 rounded-[26px] bg-gradient-to-b from-base-100 to-base-200 shadow-inner" />
                  <img
                    src={amenity.image}
                    alt={amenity.title}
                    className="relative z-10 h-24 w-24 object-contain"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/logo1.jpeg";
                    }}
                  />
                </div>
                <h3 className="text-sm font-bold text-base-content">{amenity.title}</h3>
                <p className="mt-1 text-xs font-semibold text-emerald-700">Available</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
