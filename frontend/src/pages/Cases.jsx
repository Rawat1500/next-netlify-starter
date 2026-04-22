import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Plus, Trash2, X } from "lucide-react";

const COURTS = ["High Court Allahabad", "High Court Allahabad (Lucknow Bench)", "Supreme Court", "Civil Court Gautam Budh Nagar", "District Court"];

export default function Cases({ user }) {
  const [cases, setCases] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ title: "", case_number: "", cnr_number: "", court: "High Court Allahabad", petitioner: "", respondent: "Noida Authority", village: "", khasra_no: "", status: "pending", next_hearing: "", brief: "" });

  const load = async () => {
    try { const { data } = await api.get("/cases"); setCases(data); } catch (e) { toast.error("Load failed"); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.title) { toast.error("Case title required"); return; }
    try {
      await api.post("/cases", form);
      toast.success("Case saved");
      setShow(false);
      setForm({ ...form, title: "", case_number: "", cnr_number: "", petitioner: "", village: "", khasra_no: "", next_hearing: "", brief: "" });
      load();
    } catch (e) { toast.error("Save failed"); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this case?")) return;
    await api.delete(`/cases/${id}`); toast.success("Deleted"); load();
  };

  return (
    <AppShell user={user} title="My Cases" subtitle="सभी केस · High Court · Supreme Court · Civil">
      <div className="flex justify-between items-center mb-6">
        <div className="text-sm text-slate-500">{cases.length} case(s) tracked</div>
        <button onClick={() => setShow(true)} className="bg-[#002FA7] hover:bg-[#00227A] text-white px-4 py-2.5 text-sm font-semibold flex items-center gap-2" data-testid="add-case-btn">
          <Plus className="h-4 w-4" /> Add Case
        </button>
      </div>

      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm" data-testid="cases-table">
          <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-[0.2em] text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left border-r border-slate-200">Title</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Court</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Case No.</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Village</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Status</th>
              <th className="px-4 py-3 text-left border-r border-slate-200">Next Hearing</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cases.length === 0 ? (
              <tr><td colSpan="7" className="text-center text-slate-500 py-12">No cases yet.</td></tr>
            ) : cases.map((c, i) => (
              <tr key={c.case_id} className="border-t border-slate-200 hover:bg-slate-50 cp-fade-up" style={{animationDelay: `${i*40}ms`}}>
                <td className="px-4 py-3 font-medium">{c.title}</td>
                <td className="px-4 py-3 text-slate-600">{c.court}</td>
                <td className="px-4 py-3 text-slate-600">{c.case_number || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{c.village || "—"}</td>
                <td className="px-4 py-3"><span className="px-2 py-1 text-xs bg-slate-100">{c.status}</span></td>
                <td className="px-4 py-3 text-slate-600">{c.next_hearing || "—"}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => del(c.case_id)} className="text-red-600 hover:bg-red-50 p-1" data-testid={`delete-case-${c.case_id}`}><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShow(false)}>
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()} data-testid="add-case-modal">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h3 className="font-heading text-xl font-bold">New Case · नया केस</h3>
              <button onClick={() => setShow(false)} data-testid="close-modal"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <F label="Case Title *" v={form.title} onChange={(v)=>setForm({...form,title:v})} test="new-title" colSpan="col-span-2"/>
              <div>
                <label className="cp-kbd-label">Court</label>
                <select value={form.court} onChange={(e)=>setForm({...form,court:e.target.value})} className="mt-1 w-full px-3 py-2 border border-slate-300" data-testid="new-court">
                  {COURTS.map((c)=><option key={c}>{c}</option>)}
                </select>
              </div>
              <F label="Case Number" v={form.case_number} onChange={(v)=>setForm({...form,case_number:v})} test="new-casenum"/>
              <F label="CNR Number" v={form.cnr_number} onChange={(v)=>setForm({...form,cnr_number:v})} test="new-cnr"/>
              <F label="Next Hearing" v={form.next_hearing} onChange={(v)=>setForm({...form,next_hearing:v})} test="new-hearing"/>
              <F label="Petitioner" v={form.petitioner} onChange={(v)=>setForm({...form,petitioner:v})} test="new-petitioner"/>
              <F label="Respondent" v={form.respondent} onChange={(v)=>setForm({...form,respondent:v})} test="new-respondent"/>
              <F label="Village" v={form.village} onChange={(v)=>setForm({...form,village:v})} test="new-village"/>
              <F label="Khasra No." v={form.khasra_no} onChange={(v)=>setForm({...form,khasra_no:v})} test="new-khasra"/>
              <div className="col-span-2">
                <label className="cp-kbd-label">Brief</label>
                <textarea rows={3} value={form.brief} onChange={(e)=>setForm({...form,brief:e.target.value})} className="mt-1 w-full px-3 py-2 border border-slate-300" data-testid="new-brief"/>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button onClick={() => setShow(false)} className="px-4 py-2 border border-slate-300 text-sm" data-testid="cancel-case">Cancel</button>
              <button onClick={save} className="bg-[#002FA7] text-white px-4 py-2 text-sm font-semibold" data-testid="save-case">Save Case</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

const F = ({ label, v, onChange, test, colSpan="" }) => (
  <div className={colSpan}>
    <label className="cp-kbd-label">{label}</label>
    <input value={v} onChange={(e)=>onChange(e.target.value)} className="mt-1 w-full px-3 py-2 border border-slate-300" data-testid={test}/>
  </div>
);
