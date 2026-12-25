import { useState, type FormEvent } from "react";
import type { AuditCreateRequest } from "../types/audit";

interface SearchFormProps {
  loading: boolean;
  onSubmit: (payload: AuditCreateRequest) => Promise<void>;
}

export function SearchForm({ loading, onSubmit }: SearchFormProps) {
  const [targetInput, setTargetInput] = useState("");
  const [location, setLocation] = useState("Hyderabad");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!targetInput.trim()) return;
    await onSubmit({ target_input: targetInput.trim(), location: location.trim() });
    setTargetInput("");
  }

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <input
          type="text"
          required
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value)}
          placeholder="Enter brand URL or keyword (e.g., https://example.com or clothing brand)"
          className="sm:col-span-6 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location (e.g., Hyderabad)"
          className="sm:col-span-3 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50"
        >
          {loading ? "Sending..." : "Submit Request"}
        </button>
      </form>
    </section>
  );
}
