"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface FieldConfig {
  name: string;
  label: string;
  type?: "text" | "number" | "boolean" | "textarea";
}

interface CrudActionsProps {
  table: string;
  fields: FieldConfig[];
  mode: "create" | "row";
  recordId?: string;
  record?: Record<string, unknown>;
  idColumn?: string;
  createLabel?: string;
}

export default function CrudActions({
  table,
  fields,
  mode,
  recordId,
  record,
  idColumn = "id",
  createLabel = "Add",
}: CrudActionsProps) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>(() => {
    if (record) {
      const initial: Record<string, unknown> = {};
      fields.forEach((f) => (initial[f.name] = record[f.name] ?? ""));
      return initial;
    }
    return Object.fromEntries(fields.map((f) => [f.name, f.type === "boolean" ? false : ""]));
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const resetModal = () => {
    setShowModal(false);
    if (!record) {
      setFormData(Object.fromEntries(fields.map((f) => [f.name, f.type === "boolean" ? false : ""])));
    }
  };

  const handleCreate = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from(table).insert({
      ...formData,
      created_by_user_id: user?.id,
      modified_by_user_id: user?.id,
    });
    setFormData(Object.fromEntries(fields.map((f) => [f.name, f.type === "boolean" ? false : ""])));
    setShowModal(false);
    setLoading(false);
    router.refresh();
  };

  const handleUpdate = async () => {
    if (!recordId) return;
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from(table).update({
      ...formData,
      modified_by_user_id: user?.id,
    }).eq(idColumn, recordId);
    setShowModal(false);
    setLoading(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!recordId) return;
    if (!confirm("Are you sure you want to delete this record?")) return;
    setLoading(true);
    await supabase.from(table).delete().eq(idColumn, recordId);
    setLoading(false);
    router.refresh();
  };

  const renderField = (field: FieldConfig) => {
    const value = formData[field.name];
    if (field.type === "boolean") {
      return (
        <label key={field.name} className="flex items-center gap-3 mb-4">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => setFormData({ ...formData, [field.name]: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-slate-300 text-sm">{field.label}</span>
        </label>
      );
    }
    if (field.type === "textarea") {
      return (
        <textarea
          key={field.name}
          value={(value as string) || ""}
          onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
          placeholder={field.label}
          rows={3}
          className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 mb-4 focus:outline-none focus:border-blue-500"
        />
      );
    }
    return (
      <input
        key={field.name}
        type={field.type === "number" ? "number" : "text"}
        value={(value as string) || ""}
        onChange={(e) =>
          setFormData({
            ...formData,
            [field.name]: field.type === "number" ? Number(e.target.value) : e.target.value,
          })
        }
        placeholder={field.label}
        className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 mb-4 focus:outline-none focus:border-blue-500"
      />
    );
  };

  const modalContent = (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700 max-h-[80vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-white mb-4">
          {mode === "create" ? `Add New Record` : "Edit Record"}
        </h3>
        {fields.map(renderField)}
        <div className="flex gap-3 justify-end">
          <button onClick={resetModal} className="px-4 py-2 text-slate-400 hover:text-white cursor-pointer">
            Cancel
          </button>
          <button
            onClick={mode === "create" ? handleCreate : handleUpdate}
            disabled={loading}
            className={`px-4 py-2 text-white rounded-lg disabled:opacity-50 cursor-pointer ${
              mode === "create" ? "bg-blue-600 hover:bg-blue-700" : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            {loading ? "Saving..." : mode === "create" ? createLabel : "Save"}
          </button>
        </div>
      </div>
    </div>
  );

  if (mode === "create") {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
        >
          + {createLabel}
        </button>
        {showModal && modalContent}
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
      {showModal && modalContent}
    </div>
  );
}
