import React from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { WorkflowStep } from '../types';
import { AGENTS_META } from '../data/mockData';

interface HeaderControlsProps {
  currentStep: WorkflowStep;
  isAutoTour: boolean;
  onToggleAutoTour: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJumpToStep: (step: WorkflowStep) => void;
  onReset: () => void;
}

export const HeaderControls: React.FC<HeaderControlsProps> = ({
  currentStep,
  isAutoTour,
  onToggleAutoTour,
  onPrev,
  onNext,
  onJumpToStep,
  onReset,
}) => {
  const steps: { id: WorkflowStep; label: string }[] = [
    { id: 0, label: 'Brief' },
    ...AGENTS_META.map((a) => ({ id: a.id as WorkflowStep, label: `0${a.id} ${a.shortTitle}` })),
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 md:px-6 py-3">
      <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onJumpToStep(0)}
          className="flex items-center gap-2.5 group text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-violet-500 to-emerald-400 p-[1px] shadow-[0_0_20px_rgba(34,211,238,0.3)]">
            <div className="w-full h-full rounded-[11px] bg-[#050816] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm md:text-base tracking-tight text-white">
                AI Marketing Agency
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                4D Demo Mode
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Automated 5-Agent Growth Pipeline
            </p>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-full p-1">
          {steps.map((step) => {
            const active = currentStep === step.id;
            const passed = currentStep > step.id;
            return (
              <button
                key={step.id}
                onClick={() => onJumpToStep(step.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/90 to-violet-500/90 text-white shadow-[0_0_16px_rgba(34,211,238,0.35)]'
                    : passed
                    ? 'text-emerald-300 hover:bg-white/5'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onToggleAutoTour}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
              isAutoTour
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25'
            }`}
          >
            {isAutoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {isAutoTour ? 'Pause Tour' : 'Play Auto-Tour'}
            </span>
          </button>

          <button
            onClick={onPrev}
            disabled={currentStep === 0}
            aria-label="Previous step"
            className="p-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white hover:border-white/25 disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onNext}
            disabled={currentStep === 5}
            aria-label="Next step"
            className="p-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white hover:border-white/25 disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={onReset}
            title="Reset Demo"
            className="p-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:text-rose-300 hover:border-rose-400/40 transition ml-1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
