import { createClient } from "@/lib/supabase/server";

export default async function CaptionRequestsPage() {
  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("caption_requests").select("*").order("created_datetime_utc", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Caption Requests</h1>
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
                <th className="px-6 py-3">Image ID</th>
                <th className="px-6 py-3">Profile ID</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {rows?.map((row) => (
                <tr key={row.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{String(row.id).slice(0, 8)}...</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.image_id ? String(row.image_id).slice(0, 8) + "..." : "N/A"}</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{row.profile_id ? String(row.profile_id).slice(0, 8) + "..." : "N/A"}</td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {row.created_datetime_utc ? new Date(row.created_datetime_utc).toLocaleString() : "N/A"}
                  </td>
                </tr>
              ))}
              {(!rows || rows.length === 0) && (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-400">No caption requests found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">Total: {rows?.length ?? 0} caption requests (read-only)</p>
    </div>
  );
}
