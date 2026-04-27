"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface FieldConfig {
  name: string;
  label: string;
  type?: "text" | "number" | "boolean" | "textarea";
}

interface UpdateActionProps {
  table: string;
  fields: FieldConfig[];
  recordId: string | number;
  record: Record<string, unknown>;
}

export default function UpdateAction({ table, fields, recordId, record }: UpdateActionProps) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = {};
    fields.forEach((f) => (initial[f.name] = record[f.name] ?? ""));
    return initial;
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleUpdate = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from(table).update({
      ...formData,
      modified_by_user_id: user?.id,
    }).eq("id", recordId);
    setShowModal(false);
    setLoading(false);
    router.refresh();
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="px-3 py-1 bg-amber-600/20 text-amber-300 text-xs rounded hover:bg-amber-600/30 cursor-pointer"
      >
        Edit
      </button>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Edit Record</h3>
            {fields.map((field) => (
              <input
                key={field.name}
                type={field.type === "number" ? "number" : "text"}
                value={(formData[field.name] as string) || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    [field.name]: field.type === "number" ? Number(e.target.value) : e.target.value,
                  })
                }
                placeholder={field.label}
                className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 mb-4 focus:outline-none focus:border-blue-500"
              />
            ))}
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-400 hover:text-white cursor-pointer">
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
    </>
  );
}
