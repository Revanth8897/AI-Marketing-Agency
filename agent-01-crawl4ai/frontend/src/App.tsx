import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { SearchForm } from "./components/SearchForm";
import { ResultCard } from "./components/ResultCard";
import { HistoryList } from "./components/HistoryList";
import { createAudit, deleteAudit, fetchAudits } from "./services/api";
import type { AuditCreateRequest, AuditResponse } from "./types/audit";

export default function App() {
  const [latest, setLatest] = useState<AuditResponse | null>(null);
  const [items, setItems] = useState<AuditResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadHistory() {
    try {
      setError(null);
      const data = await fetchAudits();
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError("Backend not reachable. Start FastAPI on http://localhost:8000.");
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleSubmit(payload: AuditCreateRequest) {
    setLoading(true);
    setError(null);
    try {
      const created = await createAudit(payload);
      setLatest(created);
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteAudit(id);
      if (latest?.id === id) setLatest(null);
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record");
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Navbar />
      <SearchForm loading={loading} onSubmit={handleSubmit} />

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300">
          {error}
        </div>
      )}

      {latest && <ResultCard audit={latest} />}
      <HistoryList items={items} total={total} onRefresh={loadHistory} onDelete={handleDelete} />
    </div>
  );
}
