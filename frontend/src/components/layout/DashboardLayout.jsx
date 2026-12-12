import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../services/api.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function resolveImageUrl(rawUrl) {
  if (!rawUrl) return undefined;
  if (rawUrl.startsWith("http")) return rawUrl;
  const lower = rawUrl.toLowerCase();
  const idx = lower.indexOf("uploads");
  const fromUploads = idx >= 0 ? rawUrl.slice(idx) : rawUrl;
  return `${API_BASE}/${fromUploads.replace(/^\/+/, "")}`;
}

export default function DashboardLayout({ menu, children }) {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api
      .get("/settings")
      .then((res) => setSettings(res.data || null))
      .catch(() => {});
  }, []);

  const logoUrl = settings?.logo_url;
  const dashboardBgUrl = settings?.dashboard_bg_url;

  const bgStyle = dashboardBgUrl
    ? {
        backgroundImage: `url(${resolveImageUrl(dashboardBgUrl)})`,
        backgroundSize: "cover",
        backgroundPosition: "center center"
      }
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 flex" style={bgStyle}>
      <aside className="hidden md:flex md:w-64 flex-col border-r border-slate-200 bg-white">
        <div className="h-14 flex items-center px-4 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center text-sm font-bold overflow-hidden bg-white">
              {logoUrl ? (
                <img
                  src={resolveImageUrl(logoUrl)}
                  alt="Logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>S</span>
              )}
            </div>
            <span className="text-xs font-semibold text-slate-900">
              Dashboard {user?.role}
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-3 text-xs">
          {menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 mb-1 transition ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              <span className="text-[13px]">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-14 flex items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="text-xs text-slate-500">
            Selamat datang,{" "}
            <span className="font-semibold text-slate-800">
              {user?.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-primary/10 px-2 py-1 text-[11px] text-primary font-medium">
              {user?.role}
            </span>
            <button
              onClick={logout}
              className="text-[11px] text-slate-500 hover:text-red-500"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
