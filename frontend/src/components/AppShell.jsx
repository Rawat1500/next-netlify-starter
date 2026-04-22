import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, FileText, Landmark, FileSearch, Map, Scale, LogOut, Settings,
} from "lucide-react";
import { api } from "@/lib/api";

const links = [
  { to: "/dashboard", label: "Dashboard", hi: "डैशबोर्ड", icon: LayoutDashboard, test: "nav-dashboard" },
  { to: "/narrative", label: "Narrative AI", hi: "आख्या जनरेटर", icon: FileText, test: "nav-narrative" },
  { to: "/cases", label: "My Cases", hi: "मेरे केस", icon: Scale, test: "nav-cases" },
  { to: "/court-search", label: "Court Search", hi: "न्यायालय खोज", icon: FileSearch, test: "nav-court-search" },
  { to: "/villages", label: "Villages", hi: "गाँव रिकॉर्ड", icon: Map, test: "nav-villages" },
  { to: "/policies", label: "Policies & Minutes", hi: "नीतियाँ", icon: Landmark, test: "nav-policies" },
];

export default function AppShell({ user, children, title, subtitle }) {
  const location = useLocation();
  const navigate = useNavigate();

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch {}
    localStorage.removeItem("cp_logged_in");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col" data-testid="app-sidebar">
        <div className="px-6 py-6 border-b border-slate-200">
          <Link to="/dashboard" className="flex items-center gap-2" data-testid="brand-link">
            <div className="h-9 w-9 bg-[#002FA7] flex items-center justify-center">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-heading font-extrabold text-lg leading-none">Case Pilot</div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-slate-500 mt-1">Noida Authority</div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 py-4">
          {links.map((l) => {
            const active = location.pathname === l.to;
            const Icon = l.icon;
            return (
              <Link
                key={l.to}
                to={l.to}
                data-testid={l.test}
                className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors border-l-2 ${
                  active
                    ? "bg-[#F1F5F9] text-[#020617] border-[#002FA7] font-semibold"
                    : "text-slate-600 border-transparent hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                <div>
                  <div>{l.label}</div>
                  <div className="text-[10px] text-slate-400 font-devnagri">{l.hi}</div>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="px-6 py-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <img src={user?.picture || "https://via.placeholder.com/36"} alt="" className="h-9 w-9 rounded-full" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate" data-testid="user-name">{user?.name || "User"}</div>
              <div className="text-xs text-slate-500 truncate">{user?.email}</div>
            </div>
            <button onClick={logout} className="text-slate-500 hover:text-red-600" data-testid="logout-btn" title="Logout">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <header className="backdrop-blur-xl bg-white/80 border-b border-slate-200 sticky top-0 z-10">
          <div className="px-8 py-5 flex items-end justify-between">
            <div>
              <div className="cp-kbd-label">Case Pilot · केस पायलट</div>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#020617] mt-1" data-testid="page-title">
                {title}
              </h1>
              {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
            </div>
            <Link to="/settings" className="text-slate-400 hover:text-slate-700" data-testid="settings-link">
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
