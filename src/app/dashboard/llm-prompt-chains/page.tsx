import { createClient } from "@/lib/supabase/server";

export default async function LlmPromptChainsPage() {
  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("llm_prompt_chains").select("*").order("id", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">LLM Prompt Chains</h1>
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
                <th className="px-6 py-3">Caption Request ID</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {rows?.map((row) => (
                <tr key={row.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.id}</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.caption_request_id ?? "N/A"}</td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {row.created_datetime_utc ? new Date(row.created_datetime_utc).toLocaleString() : "N/A"}
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-slate-400">No LLM prompt chains found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">Total: {rows?.length ?? 0} prompt chains (read-only)</p>
    </div>
  );
}
