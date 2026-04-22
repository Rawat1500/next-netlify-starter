import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "@/lib/api";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [state, setState] = useState(location.state?.user ? "ok" : "checking");
  const [user, setUser] = useState(location.state?.user || null);

  useEffect(() => {
    if (state === "ok") return;
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data);
        setState("ok");
      } catch {
        setState("no");
      }
    })();
  }, [state]);

  if (state === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-slate-200 border-t-[#002FA7] rounded-full animate-spin" />
      </div>
    );
  }
  if (state === "no") return <Navigate to="/" replace />;
  return React.cloneElement(children, { user });
}
