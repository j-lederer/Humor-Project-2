import { createClient } from "@/lib/supabase/server";
import ImageActions from "./ImageActions";

export default async function ImagesPage() {
  const supabase = await createClient();

  const { data: images, error } = await supabase
    .from("images")
    .select("*, profiles(email)")
    .order("created_datetime_utc", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Images</h1>
        <ImageActions mode="create" />
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300">
          Error loading images: {error.message}
        </div>
      )}

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-700/50 text-slate-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">URL</th>
                <th className="px-6 py-3">Uploaded By</th>
                <th className="px-6 py-3">Created</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {images?.map((image) => (
                <tr key={image.id} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                    {image.id.slice(0, 8)}...
                  </td>
                  <td className="px-6 py-4 text-slate-200 max-w-xs truncate">
                    {image.url ? (
                      <a
                        href={image.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        {image.url.slice(0, 50)}...
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-xs">
                    {image.profiles?.email || image.profile_id?.slice(0, 8) || "N/A"}
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {image.created_datetime_utc
                      ? new Date(
                          image.created_datetime_utc
                        ).toLocaleString()
                      : "N/A"}
                  </td>
                  <td className="px-6 py-4">
                    <ImageActions mode="row" imageId={image.id} image={image} />
                  </td>
                </tr>
              ))}
              {(!images || images.length === 0) && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    No images found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-sm text-slate-500">
        Total: {images?.length ?? 0} images
      </p>
    </div>
  );
}
