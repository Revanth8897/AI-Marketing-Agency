import type { AuditResponse } from "../types/audit";

interface ResultCardProps {
  audit: AuditResponse;
}

export function ResultCard({ audit }: ResultCardProps) {
  return (
    <section className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 shadow-xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-lg font-semibold text-white">Latest Backend Response</h2>
        <span className="px-2.5 py-1 text-xs rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
          {audit.status.toUpperCase()} &bull; ID #{audit.id}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-sm">
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-xs uppercase text-slate-500 block mb-1">Input</span>
          <span className="text-indigo-300 break-all">{audit.target_input}</span>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-xs uppercase text-slate-500 block mb-1">Location</span>
          <span className="text-slate-200">{audit.location || "Not specified"}</span>
        </div>
      </div>
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
        <span className="text-xs uppercase text-slate-500 block mb-1">Response Summary</span>
        <p className="text-sm text-slate-200 leading-relaxed">{audit.summary}</p>
      </div>
    </section>
  );
}
