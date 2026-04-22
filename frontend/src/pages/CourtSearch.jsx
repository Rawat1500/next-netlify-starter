import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Search, ExternalLink } from "lucide-react";

export default function CourtSearch({ user }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ cnr_number: "", case_title: "", court: "High Court Allahabad", status: "", parties: "" });
  const [loading, setLoading] = useState(false);

  const load = async (query="") => {
    const { data } = await api.get(`/court-cases${query ? `?q=${query}` : ""}`);
    setItems(data);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.cnr_number) { toast.error("CNR number required"); return; }
    setLoading(true);
    try {
      await api.post("/court-cases/lookup", form);
      toast.success("Case saved to registry");
      setForm({ cnr_number: "", case_title: "", court: "High Court Allahabad", status: "", parties: "" });
      load();
    } catch (e) { toast.error("Save failed"); }
    setLoading(false);
  };

  return (
    <AppShell user={user} title="Court Cases Search" subtitle="CNR lookup · cases repository">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#0F172A] text-white p-6 lg:col-span-1">
          <div className="text-[10px] tracking-[0.22em] uppercase text-slate-400">Add / Lookup</div>
          <h3 className="font-heading text-2xl font-bold mt-3 leading-tight">Record a Court case by CNR</h3>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">CNR number और case details डालें। पहले चरण में हम इसे registry में संरक्षित करेंगे; बाद में eCourts scraping जोड़ा जाएगा।</p>
          <div className="mt-6 space-y-3">
            {["cnr_number","case_title","court","status","parties"].map((k) => (
              <input key={k} value={form[k]} onChange={(e)=>setForm({...form,[k]:e.target.value})}
                placeholder={k.replace("_"," ").toUpperCase()}
                className="w-full px-3 py-2 bg-transparent border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-white"
                data-testid={`lookup-${k}`}
              />
            ))}
            <button disabled={loading} onClick={save} className="w-full bg-white text-[#020617] hover:bg-slate-200 font-semibold py-2.5 text-sm" data-testid="lookup-save">
              {loading ? "Saving..." : "Save to Registry"}
            </button>
            <a href="https://hcservices.ecourts.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-slate-300 hover:text-white mt-2">
              <ExternalLink className="h-3 w-3"/> Open eCourts HC Services
            </a>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 p-6">
          <div className="relative max-w-md mb-5">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              placeholder="CNR / Title खोजें"
              value={q}
              onChange={(e)=>{ setQ(e.target.value); load(e.target.value); }}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 focus:outline-none focus:border-[#002FA7]"
              data-testid="court-search-input"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="court-cases-table">
              <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-[0.2em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left border-r border-slate-200">CNR</th>
                  <th className="px-4 py-3 text-left border-r border-slate-200">Title</th>
                  <th className="px-4 py-3 text-left border-r border-slate-200">Court</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? <tr><td colSpan="4" className="py-10 text-center text-slate-500">No records.</td></tr> :
                  items.map((c, i) => (
                    <tr key={c.ext_id} className="border-t border-slate-200 cp-fade-up" style={{animationDelay: `${i*40}ms`}}>
                      <td className="px-4 py-3 font-mono text-xs">{c.cnr_number}</td>
                      <td className="px-4 py-3">{c.case_title}</td>
                      <td className="px-4 py-3 text-slate-600">{c.court}</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 text-xs bg-slate-100">{c.status}</span></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
