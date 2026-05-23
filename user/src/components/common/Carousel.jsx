import { useEffect, useMemo, useState } from "react";

const Carousel = ({ slides = [], durationSeconds = 10 }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const normalizedSlides = useMemo(
    () =>
      slides
        .map((slide) => (typeof slide === "string" ? { image: slide } : slide))
        .filter((slide) => slide?.image),
    [slides]
  );
  const intervalMs = Math.max(3, Number(durationSeconds) || 10) * 1000;

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % normalizedSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + normalizedSlides.length) % normalizedSlides.length);
  };

  useEffect(() => {
    setCurrentSlide(0);
  }, [normalizedSlides.length]);

  useEffect(() => {
    if (normalizedSlides.length <= 1) {
      return undefined;
    }

    const intervalId = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % normalizedSlides.length);
    }, intervalMs);

    return () => clearInterval(intervalId);
  }, [intervalMs, normalizedSlides.length]);

  useEffect(() => {
    if (normalizedSlides.length <= 1) {
      return;
    }

    const nextImage = new Image();
    nextImage.src = normalizedSlides[(currentSlide + 1) % normalizedSlides.length].image;
  }, [currentSlide, normalizedSlides]);

  if (!normalizedSlides.length) {
    return <div className="aspect-[3/2] w-full rounded-[24px] bg-base-200 sm:h-[460px] sm:aspect-auto md:h-[500px]" />;
  }

  return (
    <div className="relative aspect-[3/2] w-full max-w-full overflow-hidden rounded-[24px] bg-black sm:h-[460px] sm:aspect-auto md:h-[500px]">
      {normalizedSlides.map((slide, index) => (
        <div
          key={slide._id || slide.image || index}
          className={`absolute top-0 left-0 w-full h-full transition-opacity duration-500 ease-in-out ${
            index === currentSlide ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={slide.image}
            className="h-full w-full object-cover object-center"
            alt={slide.title || `Turf ${index + 1}`}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "low"}
            decoding="async"
          />
        </div>
      ))}
      {normalizedSlides.length > 1 && (
        <div className="absolute flex justify-between transform -translate-y-1/2 left-5 right-5 top-1/2">
          <button type="button" onClick={prevSlide} className="btn btn-circle" aria-label="Previous slide">
            &#10094;
          </button>
          <button type="button" onClick={nextSlide} className="btn btn-circle" aria-label="Next slide">
            &#10095;
          </button>
        </div>
      )}
    </div>
  );
};

export default Carousel;
