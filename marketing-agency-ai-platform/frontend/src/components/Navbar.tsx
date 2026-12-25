export function Navbar() {
  return (
    <header className="border-b border-slate-800 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Marketing Agency <span className="text-indigo-400">AI Platform</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          React + TypeScript &bull; FastAPI (Swagger) &bull; PostgreSQL Foundation
        </p>
      </div>
      <a
        href="http://localhost:8000/docs"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-indigo-300 border border-slate-700 transition"
      >
        Open Swagger Docs (/docs) &rarr;
      </a>
    </header>
  );
}
