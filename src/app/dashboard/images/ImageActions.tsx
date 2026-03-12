"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ImageActionsProps {
  mode: "create" | "row";
  imageId?: string;
  image?: Record<string, unknown>;
}

export default function ImageActions({ mode, imageId, image }: ImageActionsProps) {
  const [showModal, setShowModal] = useState(false);
  const [url, setUrl] = useState((image?.url as string) || "");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleCreate = async () => {
    if (!url.trim()) return;
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("images").insert({
      url: url.trim(),
      profile_id: user.id,
    });
    setUrl("");
    setShowModal(false);
    setLoading(false);
    router.refresh();
  };

  const handleUpdate = async () => {
    if (!url.trim() || !imageId) return;
    setLoading(true);
    await supabase.from("images").update({ url: url.trim() }).eq("id", imageId);
    setShowModal(false);
    setLoading(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!imageId) return;
    if (!confirm("Are you sure you want to delete this image?")) return;
    setLoading(true);
    await supabase.from("images").delete().eq("id", imageId);
    setLoading(false);
    router.refresh();
  };

  if (mode === "create") {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
        >
          + Add Image
        </button>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-4">
                Add New Image
              </h3>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Image URL"
                className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 mb-4 focus:outline-none focus:border-blue-500"
              />
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Adding..." : "Add"}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => setShowModal(true)}
        className="px-3 py-1 bg-amber-600/20 text-amber-300 text-xs rounded hover:bg-amber-600/30 cursor-pointer"
      >
        Edit
      </button>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="px-3 py-1 bg-red-600/20 text-red-300 text-xs rounded hover:bg-red-600/30 disabled:opacity-50 cursor-pointer"
      >
        Delete
      </button>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">
              Edit Image
            </h3>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Image URL"
              className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 mb-4 focus:outline-none focus:border-blue-500"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
