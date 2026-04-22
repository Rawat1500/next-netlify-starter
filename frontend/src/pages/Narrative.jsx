import React, { useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Bot, Copy, Loader2, Download } from "lucide-react";

const LANGS = [
  { id: "hindi", label: "हिन्दी" },
  { id: "english", label: "English" },
  { id: "bilingual", label: "Bilingual" },
];
const MODES = [
  { id: "pointwise", label: "Point-wise आख्या" },
  { id: "narrative", label: "Narrative Reply" },
  { id: "counter-affidavit", label: "Counter-affidavit" },
];

export default function Narrative({ user }) {
  const [form, setForm] = useState({
    court: "High Court Allahabad",
    case_number: "",
    petitioner: "",
    respondent: "Noida Authority",
    relief_sought: "",
    case_context: "",
    language: "hindi",
    mode: "pointwise",
  });
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const generate = async () => {
    if (!form.case_context.trim()) {
      toast.error("Please add case facts / context");
      return;
    }
    setLoading(true);
    setOutput("");
    try {
      const { data } = await api.post("/ai/generate-narrative", form);
      setOutput(data.narrative);
      toast.success("आख्या तैयार है");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  };

  const download = () => {
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `aakhya_${Date.now()}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell user={user} title="AI Narrative Builder" subtitle="बिंदुवार आख्या · Counter-affidavit · Claude Sonnet 4.5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: Form */}
        <div className="bg-white border border-slate-200 p-6">
          <div className="cp-kbd-label">Input · Case Context</div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Court" v={form.court} onChange={(v)=>update("court",v)} test="field-court" />
            <Field label="Case Number" v={form.case_number} onChange={(v)=>update("case_number",v)} test="field-case-number" />
            <Field label="Petitioner (याची)" v={form.petitioner} onChange={(v)=>update("petitioner",v)} test="field-petitioner" />
            <Field label="Respondent (प्रत्यर्थी)" v={form.respondent} onChange={(v)=>update("respondent",v)} test="field-respondent" />
          </div>
          <div className="mt-3">
            <label className="cp-kbd-label">Relief Sought</label>
            <input
              value={form.relief_sought}
              onChange={(e)=>update("relief_sought", e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-[#002FA7]"
              data-testid="field-relief"
            />
          </div>
          <div className="mt-4">
            <label className="cp-kbd-label">Case Facts / Petition Paragraphs</label>
            <textarea
              rows={14}
              value={form.case_context}
              onChange={(e)=>update("case_context", e.target.value)}
              placeholder={"Example:\nपैरा 1: याची ने ग्राम सदरपुर के खसरा संख्या 123 में 0.500 हे. भूमि अर्जित करने के विरुद्ध...\nपैरा 2: याची का कथन है कि अधिसूचना..."}
              className="mt-1 w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-[#002FA7] font-devnagri"
              data-testid="field-context"
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-6">
            <div>
              <div className="cp-kbd-label">Language</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {LANGS.map((l) => (
                  <button key={l.id} onClick={()=>update("language", l.id)}
                    className={`px-3 py-1.5 text-sm border ${form.language===l.id ? "bg-[#020617] text-white border-[#020617]" : "border-slate-300 text-slate-700 hover:border-slate-500"}`}
                    data-testid={`lang-${l.id}`}>{l.label}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="cp-kbd-label">Format</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {MODES.map((m) => (
                  <button key={m.id} onClick={()=>update("mode", m.id)}
                    className={`px-3 py-1.5 text-sm border ${form.mode===m.id ? "bg-[#002FA7] text-white border-[#002FA7]" : "border-slate-300 text-slate-700 hover:border-slate-500"}`}
                    data-testid={`mode-${m.id}`}>{m.label}</button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={loading}
            className="mt-6 w-full bg-[#002FA7] hover:bg-[#00227A] disabled:bg-slate-400 text-white font-semibold py-3 flex items-center justify-center gap-2 transition-colors"
            data-testid="generate-narrative-btn"
          >
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating... कृपया प्रतीक्षा करें</> : <><Bot className="h-4 w-4" /> आख्या Generate करें</>}
          </button>
        </div>

        {/* RIGHT: Output */}
        <div className="bg-white border border-slate-200 p-6 min-h-[600px] flex flex-col">
          <div className="flex items-center justify-between">
            <div>
              <div className="cp-kbd-label">Output · तैयार आख्या</div>
              <h3 className="font-heading text-xl font-bold mt-1">AI-drafted response</h3>
            </div>
            {output && (
              <div className="flex gap-2">
                <button onClick={copy} className="text-sm px-3 py-1.5 border border-slate-300 flex items-center gap-1 hover:bg-slate-50" data-testid="copy-output"><Copy className="h-3.5 w-3.5"/> Copy</button>
                <button onClick={download} className="text-sm px-3 py-1.5 border border-slate-300 flex items-center gap-1 hover:bg-slate-50" data-testid="download-output"><Download className="h-3.5 w-3.5"/> Download</button>
              </div>
            )}
          </div>
          <div className="mt-5 flex-1 overflow-auto border-t-2 border-[#020617] pt-5">
            {output ? (
              <div className="cp-narrative-output" data-testid="narrative-output">{output}</div>
            ) : (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <Bot className="h-12 w-12 mx-auto text-slate-300" />
                  <p className="mt-3 text-sm text-slate-500 max-w-xs">Case facts भरें, फिर generate दबाएँ। AI यहाँ बिंदुवार आख्या तैयार करेगा।</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

const Field = ({ label, v, onChange, test }) => (
  <div>
    <label className="cp-kbd-label">{label}</label>
    <input value={v} onChange={(e)=>onChange(e.target.value)}
      className="mt-1 w-full px-3 py-2 border border-slate-300 focus:outline-none focus:border-[#002FA7]"
      data-testid={test}
    />
  </div>
);
