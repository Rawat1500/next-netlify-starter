import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";
import { Search } from "lucide-react";

const TYPES = ["All", "Policy", "Board Meeting", "Circular", "Notification"];

export default function Policies({ user }) {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("All");
  const [q, setQ] = useState("");

  const load = async () => {
    const params = new URLSearchParams();
    if (type !== "All") params.set("doc_type", type);
    if (q) params.set("q", q);
    const { data } = await api.get(`/policies?${params.toString()}`);
    setItems(data);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [type, q]);

  return (
    <AppShell user={user} title="Policies & Board Meetings" subtitle="नोएडा अथॉरिटी की नीतियाँ, बोर्ड बैठक, सर्कुलर">
      <div className="flex flex-wrap gap-4 items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            placeholder="नीति खोजें · Search policies"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 focus:outline-none focus:border-[#002FA7]"
            data-testid="policy-search"
          />
        </div>
        <div className="flex gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.15em] border ${type===t ? "bg-[#020617] text-white border-[#020617]" : "border-slate-300 text-slate-600 hover:border-slate-500"}`}
              data-testid={`policy-filter-${t.toLowerCase().replace(" ","-")}`}
            >{t}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500">कोई नीति नहीं मिली।</div>
        ) : items.map((p, i) => (
          <div key={p.policy_id} className="bg-white border border-slate-200 p-6 hover:border-slate-400 cp-fade-up" style={{animationDelay: `${i*40}ms`}} data-testid={`policy-${p.policy_id}`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-[0.22em] uppercase bg-[#002FA7] text-white px-2 py-0.5">{p.doc_type}</span>
              <span className="text-xs text-slate-500">{p.date}</span>
            </div>
            <h4 className="font-heading text-lg font-bold mt-4 leading-snug">{p.title}</h4>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">{p.summary}</p>
            {p.source_url && <a href={p.source_url} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 text-xs text-[#002FA7] underline underline-offset-2">Official source →</a>}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
