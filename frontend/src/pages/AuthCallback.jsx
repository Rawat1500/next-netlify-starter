import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export default function AuthCallback() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const run = async () => {
      const hash = window.location.hash || "";
      const match = hash.match(/session_id=([^&]+)/);
      if (!match) { navigate("/"); return; }
      const session_id = match[1];
      try {
        const { data } = await api.post("/auth/session", { session_id });
        // Store as fallback in case cookies fail in cross-site scenarios
        // The real session_token cookie is set httpOnly by server.
        // For bearer fallback, we cannot read httpOnly cookie; but backend also accepts auth header.
        // We'll rely on cookie primarily; set a marker localStorage flag.
        localStorage.setItem("cp_logged_in", "1");
        window.history.replaceState(null, "", "/dashboard");
        navigate("/dashboard", { state: { user: data } });
      } catch (e) {
        console.error("Auth failed", e);
        navigate("/?auth_error=1");
      }
    };
    run();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center" data-testid="auth-callback-loading">
        <div className="h-12 w-12 mx-auto border-4 border-slate-200 border-t-[#002FA7] rounded-full animate-spin" />
        <p className="mt-4 cp-kbd-label">Signing you in · प्रमाणीकरण जारी है</p>
      </div>
    </div>
  );
}
