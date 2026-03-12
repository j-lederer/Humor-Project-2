"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const navSections = [
  {
    title: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard" }],
  },
  {
    title: "Content",
    items: [
      { href: "/dashboard/users", label: "Users" },
      { href: "/dashboard/images", label: "Images" },
      { href: "/dashboard/captions", label: "Captions" },
      { href: "/dashboard/caption-requests", label: "Caption Requests" },
      { href: "/dashboard/caption-examples", label: "Caption Examples" },
    ],
  },
  {
    title: "Humor",
    items: [
      { href: "/dashboard/humor-flavors", label: "Humor Flavors" },
      { href: "/dashboard/humor-flavor-steps", label: "Flavor Steps" },
      { href: "/dashboard/humor-flavor-mix", label: "Flavor Mix" },
      { href: "/dashboard/terms", label: "Terms" },
    ],
  },
  {
    title: "LLM",
    items: [
      { href: "/dashboard/llm-providers", label: "LLM Providers" },
      { href: "/dashboard/llm-models", label: "LLM Models" },
      { href: "/dashboard/llm-prompt-chains", label: "Prompt Chains" },
      { href: "/dashboard/llm-model-responses", label: "Model Responses" },
    ],
  },
  {
    title: "Access",
    items: [
      { href: "/dashboard/allowed-signup-domains", label: "Signup Domains" },
      { href: "/dashboard/whitelist-emails", label: "Whitelisted Emails" },
    ],
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-900">
      <aside className="w-64 bg-slate-800 border-r border-slate-700 p-4 flex flex-col overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-6 px-2">Admin Panel</h2>
        <nav className="flex-1 space-y-4">
          {navSections.map((section) => (
            <div key={section.title}>
              <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {section.title}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-3 py-1.5 rounded-lg transition-colors text-sm ${
                      pathname === item.href
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors text-left text-sm cursor-pointer mt-4"
        >
          Sign Out
        </button>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
