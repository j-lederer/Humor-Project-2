import { createClient } from "@/lib/supabase/server";

export default async function CaptionsPage() {
  const supabase = await createClient();

  const { data: captions, error } = await supabase
    .from("captions")
    .select("*")
    .order("created_datetime_utc", { ascending: false });

  // Get vote counts per caption
  const { data: votes } = await supabase
    .from("caption_votes")
    .select("caption_id, vote_value");

  const voteMap: Record<string, { up: number; down: number }> = {};
  votes?.forEach((v) => {
    if (!voteMap[v.caption_id]) voteMap[v.caption_id] = { up: 0, down: 0 };
    if (v.vote_value > 0) voteMap[v.caption_id].up++;
    else voteMap[v.caption_id].down++;
  });

  const getCaptionText = (cap: Record<string, unknown>) =>
    (cap.caption_text ||
      cap.caption ||
      cap.text ||
      cap.content ||
      cap.body ||
      "N/A") as string;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Captions</h1>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300">
          Error loading captions: {error.message}
        </div>
      )}

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-700/50 text-slate-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Caption Text</th>
                <th className="px-6 py-3">Image ID</th>
                <th className="px-6 py-3">Votes</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {captions?.map((caption) => {
                const v = voteMap[caption.id] || { up: 0, down: 0 };
                return (
                  <tr key={caption.id} className="hover:bg-slate-700/30">
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                      {caption.id.slice(0, 8)}...
                    </td>
                    <td className="px-6 py-4 text-slate-200 max-w-md">
                      {getCaptionText(caption)}
                    </td>
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                      {caption.image_id?.slice(0, 8) || "N/A"}...
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-green-400 text-xs mr-2">
                        +{v.up}
                      </span>
                      <span className="text-red-400 text-xs">-{v.down}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {caption.created_datetime_utc
                        ? new Date(
                            caption.created_datetime_utc
                          ).toLocaleString()
                        : "N/A"}
                    </td>
                  </tr>
                );
              })}
              {(!captions || captions.length === 0) && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    No captions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">
        Total: {captions?.length ?? 0} captions (read-only)
      </p>
    </div>
  );
}
