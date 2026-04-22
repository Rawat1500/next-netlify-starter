import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";
import { Search } from "lucide-react";

export default function Villages({ user }) {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");

  const load = async (query="") => {
    const { data } = await api.get(`/villages${query ? `?q=${query}` : ""}`);
    setItems(data);
  };
  useEffect(() => { load(); }, []);

  return (
    <AppShell user={user} title="Noida Villages Records" subtitle="72+ acquired villages · अधिग्रहीत गाँव रिकॉर्ड">
      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          placeholder="गाँव का नाम खोजें · Search village name"
          value={q}
          onChange={(e) => { setQ(e.target.value); load(e.target.value); }}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 focus:outline-none focus:border-[#002FA7]"
          data-testid="village-search"
        />
      </div>

      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm" data-testid="villages-table">
          <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-[0.2em] text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left border-r border-slate-200">Village · गाँव</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Tehsil</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Sector</th>
              <th className="px-4 py-3 text-right border-r border-slate-200">Total Khasra</th>
              <th className="px-4 py-3 text-right border-r border-slate-200">Area (Ha.)</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Notification</th>
              <th className="px-4 py-3 text-left">Notes</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? <tr><td colSpan="7" className="py-12 text-center text-slate-500">No villages found.</td></tr> :
              items.map((v, i) => (
                <tr key={v.village_id} className="border-t border-slate-200 hover:bg-slate-50 cp-fade-up" style={{animationDelay: `${i*30}ms`}}>
                  <td className="px-4 py-3 font-semibold">{v.name}</td>
                  <td className="px-4 py-3 text-slate-600">{v.tehsil}</td>
                  <td className="px-4 py-3 text-slate-600">{v.sector || "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{v.total_khasra}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{v.total_area_hectares.toFixed(2)}</td>
                  <td className="px-4 py-3 text-slate-600">{v.notification_year || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{v.notes || "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
