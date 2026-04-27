"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

interface ImageActionsProps {
  mode: "create" | "row";
  imageId?: string;
}

const BUCKET = "images";

async function uploadFile(supabase: ReturnType<typeof createClient>, file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const fileName = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, file);
  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
}

export default function ImageActions({ mode, imageId }: ImageActionsProps) {
  const [showModal, setShowModal] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(selected);
  };

  const resetModal = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    setShowModal(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreate = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const url = await uploadFile(supabase, file);

      await supabase.from("images").insert({
        url,
        profile_id: user.id,
        created_by_user_id: user.id,
        modified_by_user_id: user.id,
      });
      resetModal();
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!file || !imageId) return;
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const url = await uploadFile(supabase, file);
      await supabase.from("images").update({ url, modified_by_user_id: user.id }).eq("id", imageId);
      resetModal();
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!imageId) return;
    if (!confirm("Are you sure you want to delete this image?")) return;
    setLoading(true);
    await supabase.from("images").delete().eq("id", imageId);
    setLoading(false);
    router.refresh();
  };

  const filePickerUI = (
    <>
      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-600 rounded-lg cursor-pointer hover:border-blue-500 transition-colors mb-4">
        {preview ? (
          <img src={preview} alt="Preview" className="h-full object-contain rounded-lg" />
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm">Click to select an image</span>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
      {file && (
        <p className="text-xs text-slate-400 mb-4 truncate">{file.name}</p>
      )}
      {error && (
        <p className="text-xs text-red-400 mb-4">{error}</p>
      )}
    </>
  );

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
              {filePickerUI}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={resetModal}
                  className="px-4 py-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={loading || !file}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Uploading..." : "Add"}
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
            {filePickerUI}
            <div className="flex gap-3 justify-end">
              <button
                onClick={resetModal}
                className="px-4 py-2 text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading || !file}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Uploading..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
