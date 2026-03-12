import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch stats in parallel
  const [
    { count: userCount },
    { count: imageCount },
    { count: captionCount },
    { count: voteCount },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("images").select("*", { count: "exact", head: true }),
    supabase.from("captions").select("*", { count: "exact", head: true }),
    supabase.from("caption_votes").select("*", { count: "exact", head: true }),
  ]);

  // Get recent images (last 5)
  const { data: recentImages } = await supabase
    .from("images")
    .select("id, created_datetime_utc")
    .order("created_datetime_utc", { ascending: false })
    .limit(5);

  // Get top voted captions
  const { data: topCaptions } = await supabase
    .from("caption_votes")
    .select("caption_id, vote_value")
    .limit(1000);

  // Aggregate votes per caption
  const voteMap: Record<string, number> = {};
  topCaptions?.forEach((v) => {
    voteMap[v.caption_id] = (voteMap[v.caption_id] || 0) + v.vote_value;
  });
  const topCaptionIds = Object.entries(voteMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([id, score]) => ({ id, score }));

  // Fetch the actual caption texts
  let topCaptionDetails: { id: string; score: number; text: string }[] = [];
  if (topCaptionIds.length > 0) {
    const { data: captions } = await supabase
      .from("captions")
      .select("id, caption_text, caption, text, content, body")
      .in(
        "id",
        topCaptionIds.map((c) => c.id)
      );
    topCaptionDetails = topCaptionIds.map((tc) => {
      const cap = captions?.find((c) => c.id === tc.id);
      const text =
        cap?.caption_text ||
        cap?.caption ||
        cap?.text ||
        cap?.content ||
        cap?.body ||
        "N/A";
      return { ...tc, text };
    });
  }

  // Get most active users (by image uploads)
  const { data: activeUsers } = await supabase
    .from("images")
    .select("profile_id")
    .limit(1000);

  const uploaderMap: Record<string, number> = {};
  activeUsers?.forEach((img) => {
    uploaderMap[img.profile_id] = (uploaderMap[img.profile_id] || 0) + 1;
  });
  const topUploaders = Object.entries(uploaderMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Fetch uploader profiles
  let uploaderDetails: { id: string; email: string; count: number }[] = [];
  if (topUploaders.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email")
      .in(
        "id",
        topUploaders.map(([id]) => id)
      );
    uploaderDetails = topUploaders.map(([id, count]) => {
      const profile = profiles?.find((p) => p.id === id);
      return { id, email: profile?.email || "Unknown", count };
    });
  }

  const stats = [
    { label: "Total Users", value: userCount ?? 0, color: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
    { label: "Total Images", value: imageCount ?? 0, color: "bg-green-500/20 text-green-300 border-green-500/30" },
    { label: "Total Captions", value: captionCount ?? 0, color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
    { label: "Total Votes", value: voteCount ?? 0, color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`p-6 rounded-xl border ${stat.color}`}
          >
            <p className="text-sm opacity-80">{stat.label}</p>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Voted Captions */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Top Voted Captions
          </h2>
          {topCaptionDetails.length > 0 ? (
            <div className="space-y-3">
              {topCaptionDetails.map((cap, i) => (
                <div
                  key={cap.id}
                  className="flex items-start gap-3 p-3 bg-slate-700/50 rounded-lg"
                >
                  <span className="text-lg font-bold text-amber-400 min-w-[24px]">
                    #{i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 text-sm truncate">{cap.text}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Score: {cap.score > 0 ? "+" : ""}
                      {cap.score}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">No votes yet</p>
          )}
        </div>

        {/* Most Active Uploaders */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Most Active Uploaders
          </h2>
          {uploaderDetails.length > 0 ? (
            <div className="space-y-3">
              {uploaderDetails.map((user, i) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg"
                >
                  <span className="text-lg font-bold text-green-400 min-w-[24px]">
                    #{i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 text-sm truncate">
                      {user.email}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {user.count} image{user.count !== 1 ? "s" : ""} uploaded
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">No uploads yet</p>
          )}
        </div>

        {/* Recent Images */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Recent Uploads
          </h2>
          {recentImages && recentImages.length > 0 ? (
            <div className="space-y-3">
              {recentImages.map((img) => (
                <div
                  key={img.id}
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                >
                  <p className="text-slate-200 text-sm font-mono truncate">
                    {img.id.slice(0, 8)}...
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(img.created_datetime_utc).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">No images yet</p>
          )}
        </div>

        {/* Vote Distribution */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Vote Distribution
          </h2>
          {topCaptions && topCaptions.length > 0 ? (
            <div className="space-y-4">
              {(() => {
                const upvotes = topCaptions.filter(
                  (v) => v.vote_value > 0
                ).length;
                const downvotes = topCaptions.filter(
                  (v) => v.vote_value < 0
                ).length;
                const total = upvotes + downvotes || 1;
                return (
                  <>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-green-400">Upvotes</span>
                        <span className="text-slate-400">{upvotes}</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-3">
                        <div
                          className="bg-green-500 h-3 rounded-full"
                          style={{
                            width: `${(upvotes / total) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-red-400">Downvotes</span>
                        <span className="text-slate-400">{downvotes}</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-3">
                        <div
                          className="bg-red-500 h-3 rounded-full"
                          style={{
                            width: `${(downvotes / total) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      {((upvotes / total) * 100).toFixed(1)}% positive
                    </p>
                  </>
                );
              })()}
            </div>
          ) : (
            <p className="text-slate-400">No votes yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
