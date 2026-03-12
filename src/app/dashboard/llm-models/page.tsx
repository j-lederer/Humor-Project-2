import { createClient } from "@/lib/supabase/server";
import CrudActions from "../components/CrudActions";
import type { FieldConfig } from "../components/CrudActions";

const fields: FieldConfig[] = [
  { name: "name", label: "Name" },
  { name: "llm_provider_id", label: "LLM Provider ID", type: "number" },
  { name: "provider_model_id", label: "Provider Model ID" },
  { name: "is_temperature_supported", label: "Temperature Supported", type: "boolean" },
];

export default async function LlmModelsPage() {
  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("llm_models").select("*").order("id");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">LLM Models</h1>
        <CrudActions table="llm_models" fields={fields} mode="create" createLabel="Add Model" />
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
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Provider ID</th>
                <th className="px-6 py-3">Provider Model ID</th>
                <th className="px-6 py-3">Temp Support</th>
                <th className="px-6 py-3">Created</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {rows?.map((row) => (
                <tr key={row.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.id}</td>
                  <td className="px-6 py-4 text-slate-200">{row.name || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.llm_provider_id ?? "N/A"}</td>
                  <td className="px-6 py-4 text-slate-300">{row.provider_model_id || "N/A"}</td>
                  <td className="px-6 py-4">
                    {row.is_temperature_supported ? (
                      <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full">Yes</span>
                    ) : (
                      <span className="px-2 py-1 bg-slate-600/50 text-slate-400 text-xs rounded-full">No</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {row.created_datetime_utc ? new Date(row.created_datetime_utc).toLocaleString() : "N/A"}
                  </td>
                  <td className="px-6 py-4">
                    <CrudActions table="llm_models" fields={fields} mode="row" recordId={row.id} record={row} />
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">No LLM models found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">Total: {rows?.length ?? 0} models</p>
    </div>
  );
}
