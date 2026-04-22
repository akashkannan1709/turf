import { useState } from "react";
import axiosInstance from "../useAxiosInstance";

const useTurfManagement = () => {
  const [turfs, setTurfs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTurfs = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get("/api/owner/turf/all");
      const result = await response.data;
      setTurfs(result);
    } catch (err) {
      setError("Failed to fetch turfs");
    } finally {
      setIsLoading(false);
    }
  };

  const addTurf = async (newTurf) => {
    try {
      const response = await fetch("/api/turfs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTurf),
      });
      const addedTurf = await response.json();
      setTurfs((prev) => [...prev, addedTurf]);
    } catch (err) {
      setError("Failed to add turf");
    }
  };

  const editTurf = async (updatedTurf, turfId) => {
    try {
      // Check if there's a file object (image) in the data
      const hasImageFile = updatedTurf.image instanceof File;
      
      console.log("📝 [useTurfManagement] Editing turf:", turfId);
      console.log("📋 Has image file:", hasImageFile);
      console.log("🏏 Sports being sent:", updatedTurf.sportTypes);
      
      let response;
      
      if (hasImageFile) {
        // Use FormData for multipart/form-data when image is present
        const formData = new FormData();
        
        // Add all fields except image first
        Object.keys(updatedTurf).forEach((key) => {
          if (key === 'image') {
            // Add the file
            formData.append('image', updatedTurf[key]);
          } else if (key === 'sportTypes' && Array.isArray(updatedTurf[key])) {
            // Add array items
            updatedTurf[key].forEach((sport, index) => {
              formData.append(`sportTypes[${index}]`, sport);
            });
          } else if (typeof updatedTurf[key] === 'object' && updatedTurf[key] !== null) {
            // Handle nested objects like pricing
            Object.keys(updatedTurf[key]).forEach((nestedKey) => {
              formData.append(`${key}[${nestedKey}]`, updatedTurf[key][nestedKey]);
            });
          } else {
            formData.append(key, updatedTurf[key]);
          }
        });

        console.log("📤 Sending as FormData");

        response = await axiosInstance.put(
          `/api/owner/turf/${turfId}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );
      } else {
        // Use JSON for regular updates without image
        // When sending as JSON, need to format sportTypes as it might come
        const jsonData = {
          ...updatedTurf,
          sportTypes: Array.isArray(updatedTurf.sportTypes) 
            ? updatedTurf.sportTypes 
            : updatedTurf.sportTypes ? [updatedTurf.sportTypes] : []
        };
        
        console.log("📤 Sending as JSON with data:", {
          ...jsonData,
          image: jsonData.image ? "[File Object]" : undefined
        });
        
        response = await axiosInstance.put(
          `/api/owner/turf/${turfId}`,
          jsonData
        );
      }

      console.log("✅ [Response] Status:", response.status);
      console.log("✅ [Response] Success:", response.data.success);
      if (response.data.updatedTurf) {
        console.log("✅ [Response] Saved sports:", response.data.updatedTurf.sportTypes);
      }
      console.log("📊 All turfs in response:", response.data.allTurfs?.length);

      // Update state with all turfs
      setTurfs(response.data.allTurfs);
      setError(null);
      
    } catch (error) {
      console.error("❌ [Error] Failed to edit turf:", error.message);
      if (error.response?.data) {
        console.error("❌ [Error] Response data:", error.response.data);
      }
      setError(error.response?.data?.message || "Failed to edit turf");
    }
  };

  const deleteTurf = async (id) => {
    try {
      await fetch(`/api/turfs/${id}`, { method: "DELETE" });
      setTurfs((prev) => prev.filter((turf) => turf.id !== id));
    } catch (err) {
      setError("Failed to delete turf");
    }
  };

  return {
    turfs,
    isLoading,
    error,
    fetchTurfs,
    addTurf,
    editTurf,
    deleteTurf,
  };
};

export default useTurfManagement;
