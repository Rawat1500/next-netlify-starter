import React from "react";
import AppShell from "@/components/AppShell";

export default function Settings({ user }) {
  return (
    <AppShell user={user} title="Settings" subtitle="Account · Preferences">
      <div className="bg-white border border-slate-200 p-8 max-w-2xl">
        <div className="flex items-center gap-4">
          <img src={user?.picture || "https://via.placeholder.com/72"} alt="" className="h-16 w-16 rounded-full" />
          <div>
            <div className="font-heading text-xl font-bold" data-testid="settings-name">{user?.name}</div>
            <div className="text-sm text-slate-500">{user?.email}</div>
          </div>
        </div>
        <div className="mt-8 cp-kbd-label">Signed in via Google</div>
        <p className="mt-2 text-sm text-slate-600">Your session is secured with httpOnly cookies for 7 days. Use logout from the sidebar to end your session.</p>
      </div>
    </AppShell>
  );
}
