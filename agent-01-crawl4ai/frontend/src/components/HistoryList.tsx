import type { AuditResponse } from "../types/audit";

interface HistoryListProps {
  items: AuditResponse[];
  total: number;
  onRefresh: () => void;
  onDelete: (id: number) => Promise<void>;
}

export function HistoryList({ items, total, onRefresh, onDelete }: HistoryListProps) {
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">
          Saved Requests in Database <span className="text-sm text-slate-400">({total})</span>
        </h2>
        <button
          onClick={onRefresh}
          className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline"
        >
          Refresh List
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-sm text-slate-500">
          No records yet. Submit a brand URL or keyword above.
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{item.target_input}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {item.location || "N/A"} &bull; {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 text-emerald-300 border border-slate-700">
                  {item.status}
                </span>
                <button
                  onClick={() => onDelete(item.id)}
                  className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
