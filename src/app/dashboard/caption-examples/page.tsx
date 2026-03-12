import { createClient } from "@/lib/supabase/server";
import CrudActions from "../components/CrudActions";
import type { FieldConfig } from "../components/CrudActions";

const fields: FieldConfig[] = [
  { name: "caption", label: "Caption", type: "textarea" },
  { name: "image_description", label: "Image Description", type: "textarea" },
  { name: "explanation", label: "Explanation", type: "textarea" },
  { name: "priority", label: "Priority", type: "number" },
  { name: "image_id", label: "Image ID" },
];

export default async function CaptionExamplesPage() {
  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("caption_examples").select("*").order("priority").order("created_datetime_utc", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Caption Examples</h1>
        <CrudActions table="caption_examples" fields={fields} mode="create" createLabel="Add Example" />
      </div>
      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300">
          Error: {error.message}
        </div>
      )}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-700/50 text-slate-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Caption</th>
                <th className="px-6 py-3">Image Description</th>
                <th className="px-6 py-3">Explanation</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {rows?.map((row) => (
                <tr key={row.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{String(row.id).slice(0, 8)}...</td>
                  <td className="px-6 py-4 text-slate-200 max-w-xs truncate">{row.caption || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{row.image_description || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{row.explanation || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-200">{row.priority ?? "N/A"}</td>
                  <td className="px-6 py-4">
                    <CrudActions table="caption_examples" fields={fields} mode="row" recordId={row.id} record={row} />
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No caption examples found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">Total: {rows?.length ?? 0} caption examples</p>
    </div>
  );
}
