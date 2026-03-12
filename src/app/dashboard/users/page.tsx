import { createClient } from "@/lib/supabase/server";

export default async function UsersPage() {
  const supabase = await createClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_datetime_utc", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Users / Profiles</h1>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300">
          Error loading profiles: {error.message}
        </div>
      )}

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-700/50 text-slate-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Superadmin</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {profiles?.map((profile) => (
                <tr key={profile.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                    {profile.id.slice(0, 8)}...
                  </td>
                  <td className="px-6 py-4 text-slate-200">
                    {profile.email || "N/A"}
                  </td>
                  <td className="px-6 py-4">
                    {profile.is_superadmin ? (
                      <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full">
                        Yes
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-slate-600/50 text-slate-400 text-xs rounded-full">
                        No
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {profile.created_datetime_utc
                      ? new Date(
                          profile.created_datetime_utc
                        ).toLocaleString()
                      : "N/A"}
                  </td>
                </tr>
              ))}
              {(!profiles || profiles.length === 0) && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    No profiles found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">
        Total: {profiles?.length ?? 0} profiles (read-only)
      </p>
    </div>
  );
}
