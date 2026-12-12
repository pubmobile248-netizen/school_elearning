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

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api
      .get("/settings")
      .then((res) => setSettings(res.data || null))
      .catch(() => {});
  }, []);

  const schoolName = settings?.school_name || "DARUL ULUM KUMPAY";
  const schoolTagline = settings?.school_tagline || "Web Profil & E-Learning";
  const logoUrl = settings?.logo_url;

  const links = [
    { type: "route", to: "/", label: "Beranda" },
    { type: "anchor", href: "#profil", label: "Profil" },
    { type: "anchor", href: "#kegiatan", label: "Kegiatan" },
    { type: "anchor", href: "#guru", label: "Guru & Staff" }
  ];

  function handleAnchorClick(href) {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveAnchor(href);
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur shadow-sm">
      <nav className="container-page flex items-center justify-between py-3">
        <Link
          to="/"
          className="flex items-center gap-2"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            setActiveAnchor(null);
          }}
        >
          <div className="h-11 w-11 rounded-lg flex items-center justify-center font-bold overflow-hidden">
            {logoUrl ? (
              <img
                src={resolveImageUrl(logoUrl)}
                alt={schoolName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-primary text-base">S</span>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {schoolName}
            </p>
            <p className="text-xs text-slate-500">
              {schoolTagline}
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-6 text-sm">
            {links.map((item) =>
              item.type === "route" ? (
                <NavLink
                  key={item.label}
                  to={item.to}
                  onClick={() => {
                    if (item.to === "/") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                      setActiveAnchor(null);
                    }
                  }}
                  className={({ isActive }) =>
                    `relative px-1 py-1 transition ${
                      isActive
                        ? "text-primary"
                        : "text-slate-600 hover:text-primary"
                    }`
                  }
                >
                  <span>{item.label}</span>
                </NavLink>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleAnchorClick(item.href)}
                  className={
                    "relative px-1 py-1 text-sm transition " +
                    (activeAnchor === item.href
                      ? "text-primary"
                      : "text-slate-600 hover:text-primary")
                  }
                >
                  <span>{item.label}</span>
                </button>
              )
            )}
            <Link
              to={isAuthenticated ? roleToHome(user.role) : "/login"}
              className="inline-flex items-center rounded-full border border-primary/20 bg-primary px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-primary/90 transition"
            >
              {isAuthenticated ? "Masuk Dashboard" : "Login"}
            </Link>
            {isAuthenticated && (
              <button
                onClick={logout}
                className="text-xs text-slate-500 hover:text-red-500"
              >
                Logout
              </button>
            )}
          </div>
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Toggle menu</span>
            <span className="flex flex-col gap-0.5">
              <span
                className={`h-0.5 w-4 rounded-full bg-slate-800 transition ${
                  open ? "translate-y-[3px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-0.5 w-4 rounded-full bg-slate-800 transition ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-0.5 w-4 rounded-full bg-slate-800 transition ${
                  open ? "-translate-y-[3px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </nav>
      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur">
          <div className="container-page py-3 space-y-3 text-sm">
            <div className="flex flex-col gap-2">
              {links.map((item) =>
                item.type === "route" ? (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    onClick={() => {
                      if (item.to === "/") {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        setActiveAnchor(null);
                      }
                      setOpen(false);
                    }}
                    className={({ isActive }) =>
                      `block px-1 py-1 ${
                        isActive
                          ? "text-primary"
                          : "text-slate-700 hover:text-primary"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      handleAnchorClick(item.href);
                      setActiveAnchor(item.href);
                      setOpen(false);
                    }}
                    className={
                      "text-left px-1 py-1 " +
                      (activeAnchor === item.href
                        ? "text-primary"
                        : "text-slate-700 hover:text-primary")
                    }
                  >
                    {item.label}
                  </button>
                )
              )}
            </div>
            <div className="flex items-center gap-3">
              <Link
                to={isAuthenticated ? roleToHome(user.role) : "/login"}
                onClick={() => setOpen(false)}
                className="inline-flex flex-1 items-center justify-center rounded-full border border-primary/20 bg-primary px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-primary/90 transition"
              >
                {isAuthenticated ? "Masuk Dashboard" : "Login"}
              </Link>
              {isAuthenticated && (
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="text-xs text-slate-500 hover:text-red-500"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function roleToHome(role) {
  if (role === "Admin") return "/admin";
  if (role === "Guru") return "/guru";
  if (role === "Murid") return "/murid";
  return "/";
}
