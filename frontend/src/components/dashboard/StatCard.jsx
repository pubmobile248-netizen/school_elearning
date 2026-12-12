import React from "react";

export default function StatCard({ label, value, accent }) {
  return (
    <div className="rounded-xl bg-white shadow-sm border border-slate-100 p-4 flex flex-col gap-2 hover:shadow-md transition">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
      {accent && (
        <span className="inline-flex w-fit rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">
          {accent}
        </span>
      )}
    </div>
  );
}
