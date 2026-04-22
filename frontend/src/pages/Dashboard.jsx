import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { FileText, Scale, Map, Landmark, ArrowRight } from "lucide-react";

export default function Dashboard({ user }) {
  const [stats, setStats] = useState({ my_cases: 0, villages: 0, policies: 0, court_cases: 0 });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [s, c] = await Promise.all([api.get("/stats"), api.get("/cases")]);
        setStats(s.data);
        setRecent(c.data.slice(0, 5));
      } catch (e) { console.error(e); }
    })();
  }, []);

  const tiles = [
    { label: "My Cases", hi: "मेरे केस", value: stats.my_cases, icon: Scale, to: "/cases", test: "tile-cases" },
    { label: "Villages", hi: "गाँव", value: stats.villages, icon: Map, to: "/villages", test: "tile-villages" },
    { label: "Policies", hi: "नीतियाँ", value: stats.policies, icon: Landmark, to: "/policies", test: "tile-policies" },
    { label: "Court Lookups", hi: "न्यायालय खोज", value: stats.court_cases, icon: FileText, to: "/court-search", test: "tile-court" },
  ];

  return (
    <AppShell user={user} title={`नमस्ते, ${user?.name?.split(" ")[0] || "Officer"}`} subtitle="Today's case-load at a glance · आज का कार्यभार">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {tiles.map((t, i) => (
          <Link key={t.label} to={t.to} className="cp-dash-card p-6 cp-fade-up" style={{ animationDelay: `${i*60}ms` }} data-testid={t.test}>
            <t.icon className="h-5 w-5 text-[#002FA7]" />
            <div className="cp-kbd-label mt-6">{t.label}</div>
            <div className="font-heading text-5xl font-extrabold mt-3 tracking-tighter">{t.value}</div>
            <div className="text-xs text-slate-500 mt-1 font-devnagri">{t.hi}</div>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="cp-kbd-label">Recent Cases</div>
              <h3 className="font-heading text-xl font-bold mt-1">आपके हाल के केस</h3>
            </div>
            <Link to="/cases" className="text-sm text-[#002FA7] hover:underline" data-testid="view-all-cases">View all →</Link>
          </div>
          <div className="mt-5">
            {recent.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-slate-500">No cases yet · अभी तक कोई केस नहीं।</p>
                <Link to="/cases" className="inline-block mt-3 bg-[#002FA7] text-white px-4 py-2 text-sm" data-testid="add-first-case">Add first case</Link>
              </div>
            ) : (
              <table className="w-full text-sm" data-testid="recent-cases-table">
                <thead className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  <tr className="border-b border-slate-200">
                    <th className="py-2 text-left">Case</th>
                    <th className="py-2 text-left">Court</th>
                    <th className="py-2 text-left">Status</th>
                    <th className="py-2 text-left">Hearing</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((c) => (
                    <tr key={c.case_id} className="border-b border-slate-100">
                      <td className="py-3 font-medium">{c.title}</td>
                      <td className="py-3 text-slate-600">{c.court}</td>
                      <td className="py-3"><span className="px-2 py-1 text-xs bg-slate-100">{c.status}</span></td>
                      <td className="py-3 text-slate-600">{c.next_hearing || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <Link to="/narrative" className="bg-[#0F172A] text-white p-8 flex flex-col justify-between hover:bg-[#020617] transition-colors" data-testid="cta-narrative">
          <div>
            <div className="text-[10px] tracking-[0.22em] uppercase text-slate-400">Quick action</div>
            <div className="font-heading text-3xl font-extrabold mt-4 leading-tight">Draft a Point-wise<br/>आख्या now</div>
            <p className="mt-4 text-slate-300 text-sm">Paste writ petition para-wise, Case Pilot drafts the formal Hindi reply in seconds.</p>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm">Launch generator <ArrowRight className="h-4 w-4" /></div>
        </Link>
      </div>
    </AppShell>
  );
}
