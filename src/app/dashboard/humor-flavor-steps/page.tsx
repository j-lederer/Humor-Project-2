import { createClient } from "@/lib/supabase/server";

export default async function HumorFlavorStepsPage() {
  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("humor_flavor_steps").select("*").order("humor_flavor_id").order("order_by");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Humor Flavor Steps</h1>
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
                <th className="px-6 py-3">Flavor ID</th>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Model ID</th>
                <th className="px-6 py-3">Temperature</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {rows?.map((row) => (
                <tr key={row.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.id}</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.humor_flavor_id ?? "N/A"}</td>
                  <td className="px-6 py-4 text-slate-200">{row.order_by ?? "N/A"}</td>
                  <td className="px-6 py-4 text-slate-300 max-w-xs truncate">{row.description || "N/A"}</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.llm_model_id ?? "N/A"}</td>
                  <td className="px-6 py-4 text-slate-200">{row.llm_temperature ?? "N/A"}</td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {row.created_datetime_utc ? new Date(row.created_datetime_utc).toLocaleString() : "N/A"}
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">No humor flavor steps found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">Total: {rows?.length ?? 0} steps (read-only)</p>
    </div>
  );
}
