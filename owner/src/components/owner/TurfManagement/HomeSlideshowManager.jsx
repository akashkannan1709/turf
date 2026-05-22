import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Trash2 } from "lucide-react";
import axiosInstance from "../../../hooks/useAxiosInstance";

const HomeSlideshowManager = () => {
  const [slides, setSlides] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchSlides = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get("/api/owner/turf/home-slides");
      setSlides(response.data?.slides || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load home slides");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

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
      event.target.reset();
      toast.success("Slide image added");
      await fetchSlides();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to add slide");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (slideId) => {
    try {
      setDeletingId(slideId);
      await axiosInstance.delete(`/api/owner/turf/home-slides/${slideId}`);
      toast.success("Slide image deleted");
      await fetchSlides();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete slide");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Home Slideshow</h2>
          <p className="text-sm text-base-content/60">Images shown in the user home page carousel.</p>
        </div>
        <span className="badge badge-neutral">{slides.length} slide{slides.length === 1 ? "" : "s"}</span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label className="form-control">
          <span className="label-text">Image</span>
          <input
            type="file"
            accept="image/*"
            className="file-input file-input-bordered w-full"
            onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
          />
        </label>
        <label className="form-control">
          <span className="label-text">Title</span>
          <input
            type="text"
            className="input input-bordered w-full"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Optional slide label"
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving ? <span className="loading loading-spinner loading-sm" /> : <ImagePlus size={18} />}
          Add
        </button>
      </form>

      <div className="mt-5">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="skeleton aspect-video rounded-xl" />
            ))}
          </div>
        ) : slides.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {slides.map((slide) => (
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
                {slide.title && <p className="truncate px-3 py-2 text-sm font-semibold">{slide.title}</p>}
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
