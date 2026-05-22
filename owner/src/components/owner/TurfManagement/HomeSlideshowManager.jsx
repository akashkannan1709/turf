import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Clock3, Images, Save, Trash2, Upload } from "lucide-react";
import axiosInstance from "../../../hooks/useAxiosInstance";

const DEFAULT_DURATION_SECONDS = 10;
const DEFAULT_MAX_SLIDES = 5;
const fallbackSlides = [
  { _id: "default-opening", image: "/slide-opening.jpeg", title: "Default slide 1", isDefault: true },
  { _id: "default-banner-1", image: "/banner-1.png", title: "Default slide 2", isDefault: true },
  { _id: "default-banner-2", image: "/banner-2.png", title: "Default slide 3", isDefault: true },
  { _id: "default-banner-3", image: "/banner-3.png", title: "Default slide 4", isDefault: true },
];

const HomeSlideshowManager = () => {
  const [slides, setSlides] = useState([]);
  const [maxSlides, setMaxSlides] = useState(DEFAULT_MAX_SLIDES);
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState("");
  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_DURATION_SECONDS);
  const [hiddenDefaultSlideIds, setHiddenDefaultSlideIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingDuration, setIsSavingDuration] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const selectedPreview = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : ""),
    [selectedFile]
  );
  const activeFallbackSlides = fallbackSlides.filter((slide) => !hiddenDefaultSlideIds.includes(slide._id));
  const visibleSlides = [...activeFallbackSlides, ...slides].slice(0, maxSlides);
  const displayedSlideCount = visibleSlides.length;
  const slotsLeft = Math.max(maxSlides - displayedSlideCount, 0);
  const isAtLimit = slotsLeft === 0;

  const fetchSlides = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get("/api/owner/turf/home-slides");
      setSlides(response.data?.slides || []);
      setMaxSlides(response.data?.maxSlides || DEFAULT_MAX_SLIDES);
      setDurationSeconds(response.data?.settings?.durationSeconds || DEFAULT_DURATION_SECONDS);
      setHiddenDefaultSlideIds(response.data?.settings?.hiddenDefaultSlideIds || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load home slides");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  useEffect(() => {
    return () => {
      if (selectedPreview) {
        URL.revokeObjectURL(selectedPreview);
      }
    };
  }, [selectedPreview]);

  const handleSubmit = async () => {
    if (isAtLimit) {
      toast.error(`Maximum ${maxSlides} slideshow images allowed`);
      return;
    }

    if (!selectedFile) {
      toast.error("Choose an image first");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("title", title);

    try {
      setIsSaving(true);
      await axiosInstance.post("/api/owner/turf/home-slides", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSelectedFile(null);
      setTitle("");
      toast.success("Slide image added");
      await fetchSlides();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to add slide");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDurationSave = async () => {
    const nextDuration = Number(durationSeconds);

    if (!Number.isFinite(nextDuration) || nextDuration < 3 || nextDuration > 60) {
      toast.error("Duration must be between 3 and 60 seconds");
      return;
    }

    try {
      setIsSavingDuration(true);
      const response = await axiosInstance.put("/api/owner/turf/home-slides/settings", {
        durationSeconds: nextDuration,
      });
      setDurationSeconds(response.data?.settings?.durationSeconds || nextDuration);
      toast.success("Slideshow duration updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update duration");
    } finally {
      setIsSavingDuration(false);
    }
  };

  const handleDelete = async (slideId) => {
    try {
      setDeletingId(slideId);

      if (fallbackSlides.some((slide) => slide._id === slideId)) {
        const nextHiddenDefaultSlideIds = [...new Set([...hiddenDefaultSlideIds, slideId])];
        const response = await axiosInstance.put("/api/owner/turf/home-slides/settings", {
          durationSeconds,
          hiddenDefaultSlideIds: nextHiddenDefaultSlideIds,
        });
        setHiddenDefaultSlideIds(response.data?.settings?.hiddenDefaultSlideIds || nextHiddenDefaultSlideIds);
        toast.success("Default slide removed");
      } else {
        await axiosInstance.delete(`/api/owner/turf/home-slides/${slideId}`);
        toast.success("Slide image deleted");
      }

      await fetchSlides();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete slide");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-primary/10 p-2 text-primary">
              <Images size={20} />
            </span>
            <h2 className="text-xl font-bold">Home Slideshow</h2>
          </div>
          <p className="mt-2 text-sm text-base-content/60">
            Manage the images shown on the user home page carousel.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[340px]">
          <div className="rounded-xl border border-base-300 bg-base-200/60 px-4 py-3">
            <p className="text-xs font-semibold uppercase text-base-content/50">Images</p>
            <p className="mt-1 text-2xl font-black">{displayedSlideCount}/{maxSlides}</p>
            <p className="text-xs text-base-content/60">{slotsLeft} slot{slotsLeft === 1 ? "" : "s"} left</p>
          </div>
          <div className="rounded-xl border border-base-300 bg-base-200/60 px-4 py-3">
            <p className="text-xs font-semibold uppercase text-base-content/50">Duration</p>
            <p className="mt-1 text-2xl font-black">{durationSeconds}s</p>
            <p className="text-xs text-base-content/60">Per slide</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div className="form-control">
              <span className="label-text">Image</span>
              <label
                className={`btn btn-outline btn-square ${isAtLimit ? "btn-disabled" : ""}`}
                title="Upload image"
                aria-label="Upload image"
              >
                <Upload size={18} />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isAtLimit}
                  onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
                />
              </label>
            </div>
            <label className="form-control">
              <span className="label-text">Title</span>
              <input
                type="text"
                className="input input-bordered w-full"
                value={title}
                disabled={isAtLimit}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Slide label"
              />
            </label>
            <button
              type="button"
              className="btn btn-primary btn-square"
              onClick={handleSubmit}
              disabled={isSaving || isAtLimit}
              title="Add image"
              aria-label="Add image"
            >
              {isSaving ? <span className="loading loading-spinner loading-sm" /> : <Upload size={18} />}
            </button>
          </div>

          <div className="mt-3 min-h-[34px]">
            {selectedPreview ? (
              <div className="flex items-center gap-3 rounded-xl bg-base-100 p-2">
                <img src={selectedPreview} alt="Selected slide preview" className="h-16 w-24 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{selectedFile?.name}</p>
                  <p className="text-xs text-base-content/60">Ready to add to the homepage carousel</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-base-content/60">
                {isAtLimit
                  ? `Delete one image before adding another. Maximum ${maxSlides} images allowed.`
                  : "Recommended: wide landscape image for best home page fit."}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
          <label className="form-control">
            <span className="label-text flex items-center gap-2">
              <Clock3 size={16} />
              Slide duration
            </span>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                min="3"
                max="60"
                className="input input-bordered w-full"
                value={durationSeconds}
                onChange={(event) => setDurationSeconds(event.target.value)}
              />
              <button type="button" className="btn btn-neutral" onClick={handleDurationSave} disabled={isSavingDuration}>
                {isSavingDuration ? <span className="loading loading-spinner loading-sm" /> : <Save size={18} />}
                Set
              </button>
            </div>
            <span className="label-text-alt mt-2 text-base-content/60">
              Default is 10 seconds. Allowed range: 3 to 60 seconds.
            </span>
          </label>
        </div>
      </div>

      <div className="mt-5">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: maxSlides }).map((_, index) => (
              <div key={index} className="skeleton aspect-video rounded-xl" />
            ))}
          </div>
        ) : visibleSlides.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {visibleSlides.map((slide) => (
              <div key={slide._id} className="group relative overflow-hidden rounded-xl border border-base-300 bg-base-200">
                <img src={slide.image} alt={slide.title || "Home slide"} className="aspect-video w-full object-cover" />
                <button
                  type="button"
                  className="btn btn-error btn-sm btn-circle absolute right-2 top-2"
                  onClick={() => handleDelete(slide._id)}
                  disabled={deletingId === slide._id}
                  title="Delete slide"
                >
                  {deletingId === slide._id ? <span className="loading loading-spinner loading-xs" /> : <Trash2 size={16} />}
                </button>
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold">{slide.title || "Untitled slide"}</p>
                  <p className="text-xs text-base-content/50">
                    {slide.isDefault ? "Default carousel image" : "Uploaded carousel image"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-base-300 p-4 text-sm text-base-content/60">
            No custom home slides yet. The user app will show the default banner images until you add one.
          </p>
        )}
      </div>
    </section>
  );
};

export default HomeSlideshowManager;
