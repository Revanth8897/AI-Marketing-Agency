import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Rocket, Sparkles } from 'lucide-react';
import { SearchInput } from '../types';

interface SearchHeroProps {
  initialInput: SearchInput;
  onLaunch: (input: SearchInput) => void;
}

export const SearchHero: React.FC<SearchHeroProps> = ({ initialInput, onLaunch }) => {
  const [query, setQuery] = useState(initialInput.query);
  const [location, setLocation] = useState(initialInput.location);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onLaunch({ query: query.trim(), location: location.trim() });
  };

  const applySample = (q: string, loc: string) => {
    setQuery(q);
    setLocation(loc);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full max-w-3xl mx-auto px-4 text-center pointer-events-auto"
    >
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-cyan-400/30 text-cyan-200 text-xs font-medium mb-5 backdrop-blur-md">
        <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
        Interactive 4D Client Presentation • Zero Paid APIs
      </div>

      <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
        Turn Any Brand URL Into a{' '}
        <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
          Full Viral Campaign
        </span>
      </h1>

      <p className="text-sm sm:text-base text-slate-300/90 max-w-xl mx-auto mb-7">
        Watch our 5 autonomous AI agents discover competitors, audit viral reels, engineer video prompts, render assets, and publish everywhere.
      </p>

      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-2xl p-2.5 sm:p-3 flex flex-col sm:flex-row items-stretch gap-2.5"
      >
        <div className="flex-1 flex items-center gap-2.5 bg-white/[0.04] rounded-xl px-3.5 py-2.5 border border-white/10 focus-within:border-cyan-400/60 transition">
          <Search className="w-4 h-4 text-cyan-400 shrink-0" />
          <input
            type="text"
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter brand URL or keyword (e.g. https://xyzclothing.com)"
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        <div className="sm:w-48 flex items-center gap-2 bg-white/[0.04] rounded-xl px-3.5 py-2.5 border border-white/10 focus-within:border-violet-400/60 transition">
          <MapPin className="w-4 h-4 text-violet-400 shrink-0" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (optional)"
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-violet-500 to-emerald-500 hover:brightness-110 text-white font-semibold text-sm shadow-[0_0_25px_rgba(34,211,238,0.35)] transition shrink-0"
        >
          <Rocket className="w-4 h-4" />
          Launch AI Agents
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
        <span>Quick Fill:</span>
        <button
          type="button"
          onClick={() => applySample('https://xyzclothing.com', 'Hyderabad, India')}
          className="px-3 py-1 rounded-full bg-white/[0.05] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-slate-200 transition"
        >
          https://xyzclothing.com
        </button>
        <button
          type="button"
          onClick={() => applySample('Clothing Brand, Hyderabad', 'Hyderabad, India')}
          className="px-3 py-1 rounded-full bg-white/[0.05] hover:bg-violet-500/20 border border-white/10 hover:border-violet-400/40 text-slate-200 transition"
        >
          Clothing Brand, Hyderabad
        </button>
      </div>
    </motion.div>
  );
};
