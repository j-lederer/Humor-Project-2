import { createClient } from "@/lib/supabase/server";
import CrudActions from "../components/CrudActions";
import type { FieldConfig } from "../components/CrudActions";

const fields: FieldConfig[] = [
  { name: "term", label: "Term" },
  { name: "definition", label: "Definition", type: "textarea" },
  { name: "example", label: "Example", type: "textarea" },
  { name: "priority", label: "Priority", type: "number" },
];

export default async function TermsPage() {
  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("terms").select("*").order("priority").order("id");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Terms</h1>
        <CrudActions table="terms" fields={fields} mode="create" createLabel="Add Term" />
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
                <th className="px-6 py-3">Term</th>
                <th className="px-6 py-3">Definition</th>
                <th className="px-6 py-3">Example</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {rows?.map((row) => (
                <tr key={row.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.id}</td>
                  <td className="px-6 py-4 text-slate-200">{row.term || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{row.definition || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{row.example || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-200">{row.priority ?? "N/A"}</td>
                  <td className="px-6 py-4">
                    <CrudActions table="terms" fields={fields} mode="row" recordId={row.id} record={row} />
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No terms found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">Total: {rows?.length ?? 0} terms</p>
    </div>
  );
}
