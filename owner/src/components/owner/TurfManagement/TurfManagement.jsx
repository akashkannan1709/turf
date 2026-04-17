import { useEffect, useState } from "react";
import useTurfManagement from "@hooks/owner/useTurfManagement";
import EditTurfForm from "./EditTurfForm";
import TurfCardSkeleton from "./TurfCardSkeleton";
import TurfCard from "./TurfCard";

const TurfManagement = () => {
  const { turfs, isLoading, error, fetchTurfs, editTurf } = useTurfManagement();
  const [editingTurf, setEditingTurf] = useState(null);

  useEffect(() => {
    fetchTurfs();
  }, []);

  const handleEdit = (turf) => {
    setEditingTurf(turf);
  };

  const handleSaveEdit = (updatedTurf, turfId) => {
    editTurf(updatedTurf, turfId);
    setEditingTurf(null);
  };

  const handleCancelEdit = () => {
    setEditingTurf(null);
  };

  if (error) {
    return <div className="text-error text-center mt-8">{error}</div>;
  }

  const primaryTurf = turfs[0];
  const hiddenTurfsCount = Math.max(turfs.length - 1, 0);

  return (
    <div className="w-full min-h-screen">
      {editingTurf ? (
        <EditTurfForm
          turf={editingTurf}
          onSave={handleSaveEdit}
          onCancel={handleCancelEdit}
          turfId={editingTurf._id}
        />
      ) : (
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-3 text-center">Venue Management</h1>
          <p className="mb-8 text-center text-sm text-gray-500">
            This product is positioned as a single-turf venue app.
          </p>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 max-w-xl mx-auto">
              {[...Array(1)].map((_, index) => (
                <div key={index} className="w-full">
                  <TurfCardSkeleton />
                </div>
              ))}
            </div>
          ) : primaryTurf ? (
            <div className="max-w-xl mx-auto">
              <div className="w-full">
                <TurfCard turf={primaryTurf} onEdit={() => handleEdit(primaryTurf)} />
              </div>
              {hiddenTurfsCount > 0 && (
                <p className="mt-4 text-center text-xs text-warning">
                  {hiddenTurfsCount} extra turf record{hiddenTurfsCount > 1 ? "s are" : " is"} still stored, but the UI is now focused on the primary venue only.
                </p>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-500 mt-8">
              No turf available.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TurfManagement;
