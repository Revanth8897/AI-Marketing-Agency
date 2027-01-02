import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  Pause,
  Phone,
  Play,
  Send,
  Sparkles,
  TrendingUp,
  Video,
  Youtube,
  Linkedin,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  Competitor,
  CompetitorAudit,
  PlatformPost,
  VideoPrompt,
  WorkflowStep,
} from '../types';
import { AGENTS_META } from '../data/mockData';

interface AgentPanelsProps {
  currentStep: Exclude<WorkflowStep, 0>;
  query: string;
  competitors: Competitor[];
  selectedCompetitor: Competitor;
  audit: CompetitorAudit;
  prompt: VideoPrompt;
  customNote: string;
  onChangeCustomNote: (note: string) => void;
  onSelectCompetitor: (comp: Competitor) => void;
  onAdvance: (next: WorkflowStep) => void;
  platformPosts: PlatformPost[];
  onPublishAll: () => void;
  isPublishing: boolean;
}

const panelVariants = {
  initial: { opacity: 0, y: 24, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -16, scale: 0.98 },
};

export const AgentPanels: React.FC<AgentPanelsProps> = ({
  currentStep,
  query,
  competitors,
  selectedCompetitor,
  audit,
  prompt,
  customNote,
  onChangeCustomNote,
  onSelectCompetitor,
  onAdvance,
  platformPosts,
  onPublishAll,
  isPublishing,
}) => {
  const meta = AGENTS_META.find((a) => a.id === currentStep)!;

  // Agent 1 scanning simulation
  const [isScanning, setIsScanning] = useState(true);
  useEffect(() => {
    if (currentStep === 1) {
      setIsScanning(true);
      const t = setTimeout(() => setIsScanning(false), 900);
      return () => clearTimeout(t);
    }
  }, [currentStep, query]);

  // Agent 3 copy state
  const [copied, setCopied] = useState(false);
  const handleCopyPrompt = () => {
    const fullText = [
      `TITLE: ${prompt.title}`,
      `CONCEPT: ${prompt.concept}`,
      `3-SECOND HOOK: ${prompt.hook3Sec}`,
      '',
      'SCENE BREAKDOWN:',
      ...prompt.scenes.map(
        (s) => `Scene ${s.sceneNumber} (${s.timestamp}): ${s.visual} | Action: ${s.action}`
      ),
      '',
      `CAMERA & LIGHTING: ${prompt.cameraAndLighting}`,
      `VOICEOVER SCRIPT: ${prompt.voiceoverScript}`,
      `MUSIC MOOD: ${prompt.musicMood}`,
      `CTA: ${prompt.ctaText}`,
    ].join('\n');

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Agent 4 render progress & preview player
  const [renderStage, setRenderStage] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(true);
  const renderStages = ['Script', 'Visuals', 'Voiceover', 'Subtitles', 'Final MP4'];

  useEffect(() => {
    if (currentStep === 4) {
      setRenderStage(0);
      const timers = [1, 2, 3, 4].map((stage, i) =>
        setTimeout(() => setRenderStage(stage), (i + 1) * 550)
      );
      return () => timers.forEach(clearTimeout);
    }
  }, [currentStep]);

  const handleDownloadBrief = () => {
    const content = `AI MARKETING AGENCY — 4D CAMPAIGN ASSET BRIEF (DEMO)
========================================================
Target Query: ${query}
Benchmark Competitor: ${selectedCompetitor.name} (${selectedCompetitor.domain})
Title: ${prompt.title}

[3-SECOND HOOK]
${prompt.hook3Sec}

[SCENE BREAKDOWN]
${prompt.scenes
  .map((s) => `- Scene ${s.sceneNumber} [${s.timestamp}]: ${s.visual} (${s.action})`)
  .join('\n')}

[VOICEOVER SCRIPT]
${prompt.voiceoverScript}

[CAMERA, LIGHTING & STYLE]
${prompt.cameraAndLighting}

[MUSIC MOOD]
${prompt.musicMood}

[CTA]
${prompt.ctaText}
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedCompetitor.name.toLowerCase().replace(/\s+/g, '-')}-video-brief.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      key={currentStep}
      variants={panelVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="w-full max-w-5xl mx-auto px-4 pointer-events-auto"
    >
      <div className="glass-panel rounded-3xl p-5 sm:p-6 max-h-[76vh] flex flex-col">
        {/* Panel Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border"
                style={{
                  color: meta.color,
                  borderColor: `${meta.color}55`,
                  backgroundColor: `${meta.color}18`,
                }}
              >
                Agent 0{meta.id}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white">{meta.title}</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">{meta.subtitle}</p>
          </div>
          <div className="text-xs text-slate-400 bg-white/[0.04] border border-white/10 rounded-full px-3 py-1">
            Query: <span className="text-cyan-300 font-medium">{query}</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="pt-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
          {/* AGENT 1: COMPETITOR DISCOVERY */}
          {currentStep === 1 && (
            <>
              {isScanning ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-9 h-9 text-cyan-400 animate-spin" />
                  <p className="text-sm text-cyan-200 font-medium">
                    Scanning live search results & social graphs for "{query}"...
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {competitors.map((comp) => {
                    const isSelected = comp.id === selectedCompetitor.id;
                    return (
                      <button
                        key={comp.id}
                        onClick={() => {
                          onSelectCompetitor(comp);
                          onAdvance(2);
                        }}
                        className={`text-left glass-card rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                          isSelected ? 'border-cyan-400/70 bg-cyan-500/10' : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <h3 className="font-bold text-white text-sm">{comp.name}</h3>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
                              {comp.relevanceScore}% Match
                            </span>
                          </div>
                          <p className="text-xs text-cyan-300 flex items-center gap-1 mb-2">
                            <ExternalLink className="w-3 h-3" /> {comp.domain}
                          </p>
                          <p className="text-xs text-slate-300 leading-relaxed">{comp.whyCompete}</p>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/10">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-violet-400" /> {comp.location}
                          </span>
                          <span className="text-cyan-300 font-semibold flex items-center gap-1">
                            Audit <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* AGENT 2: DEEP AUDIT & SOCIAL SCRAPER */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 glass-card rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white">{selectedCompetitor.name} — Brand Intel</h3>
                    <span className="text-xs text-cyan-300">{audit.social.followers} Followers</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{audit.aboutUs}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {audit.coreServices.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-full text-[11px] bg-white/[0.06] text-slate-200 border border-white/10"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-4 space-y-2 text-xs">
                  <h4 className="font-semibold text-white mb-1">Verified Signals</h4>
                  <p className="flex items-center gap-2 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" /> {audit.location}
                  </p>
                  <p className="flex items-center gap-2 text-slate-300">
                    <Mail className="w-3.5 h-3.5 text-violet-400 shrink-0" /> {audit.contact.email}
                  </p>
                  <p className="flex items-center gap-2 text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {audit.contact.phone}
                  </p>
                  <p className="flex items-center gap-2 text-pink-300 font-medium pt-1">
                    <Instagram className="w-3.5 h-3.5 shrink-0" /> {audit.social.instagram} ({audit.social.engagementRate})
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> Top Performing Viral Reels Extracted
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {audit.viralReels.map((reel) => (
                    <div
                      key={reel.id}
                      className={`rounded-2xl p-3.5 border border-white/10 bg-gradient-to-br ${reel.gradient} flex flex-col justify-between min-h-[145px]`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold text-white/90">
                        <span className="px-2 py-0.5 rounded-full bg-black/40">{reel.duration}</span>
                        <span>{reel.views} views</span>
                      </div>
                      <div className="mt-4">
                        <p className="text-xs font-bold text-white mb-1">{reel.title}</p>
                        <p className="text-[11px] text-slate-200 italic leading-snug">{reel.hook}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => onAdvance(3)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-semibold hover:brightness-110 transition"
                >
                  Send to Video Prompt Agent <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* AGENT 3: VIDEO PROMPT GENERATOR */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="glass-card rounded-2xl p-3.5 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                <Sparkles className="w-4 h-4 text-violet-400 shrink-0 hidden sm:block" />
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => onChangeCustomNote(e.target.value)}
                  placeholder="Customize target offer or tone (e.g., '20% launch drop, bold dark luxury vibe')..."
                  className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  onClick={handleCopyPrompt}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-white transition shrink-0"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Full Prompt'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                <div className="glass-card rounded-2xl p-4 space-y-2.5">
                  <h3 className="text-sm font-bold text-white">{prompt.title}</h3>
                  <p className="text-slate-300 leading-relaxed">{prompt.concept}</p>
                  <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-400/30">
                    <span className="font-semibold text-violet-300">3-Second Hook: </span>
                    <span className="text-slate-200">{prompt.hook3Sec}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30">
                    <span className="font-semibold text-cyan-300">Voiceover Script: </span>
                    <span className="text-slate-200 italic">{prompt.voiceoverScript}</span>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-4 space-y-2">
                  <h4 className="font-bold text-white text-sm mb-1">Scene-by-Scene Breakdown</h4>
                  {prompt.scenes.map((s) => (
                    <div key={s.sceneNumber} className="p-2 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="flex items-center justify-between text-cyan-300 font-semibold mb-0.5">
                        <span>Scene 0{s.sceneNumber}</span>
                        <span>{s.timestamp}</span>
                      </div>
                      <p className="text-slate-200">{s.visual}</p>
                      <p className="text-slate-400 mt-0.5">{s.action}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={() => onAdvance(4)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-semibold hover:brightness-110 transition"
                >
                  Approve & Generate Video <Video className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* AGENT 4: VIDEO CREATION & ASSET */}
          {currentStep === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-4">
                <h3 className="text-sm font-bold text-white">Automated Rendering Pipeline</h3>
                <div className="space-y-2">
                  {renderStages.map((stage, i) => {
                    const done = renderStage >= i;
                    return (
                      <div
                        key={stage}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                          done
                            ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-200'
                            : 'bg-white/[0.03] border-white/10 text-slate-400'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                          )}
                          {stage}
                        </span>
                        <span>{done ? 'Completed' : 'Processing...'}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    onClick={handleDownloadBrief}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-semibold text-white transition"
                  >
                    <Download className="w-4 h-4 text-cyan-300" /> Download Video Brief / Demo Asset
                  </button>
                  <button
                    onClick={() => onAdvance(5)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-emerald-500 text-xs font-semibold text-white hover:brightness-110 transition"
                  >
                    Send to Auto-Publisher <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 9:16 Vertical Reel Preview Mockup */}
              <div className="md:col-span-5 flex justify-center">
                <div className="w-52 h-[370px] rounded-[28px] p-2 bg-gradient-to-br from-cyan-400 via-violet-500 to-emerald-400 shadow-[0_0_40px_rgba(139,92,246,0.3)]">
                  <div className="w-full h-full rounded-[22px] bg-[#070b1a] relative overflow-hidden flex flex-col justify-between p-4">
                    <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/20 via-transparent to-violet-600/35 pointer-events-none" />
                    <div className="relative z-10 flex items-center justify-between text-[10px] text-white/90">
                      <span className="px-2 py-0.5 rounded-full bg-black/45">9:16 Reel Preview</span>
                      <span>0:22</span>
                    </div>

                    <div className="relative z-10 text-center space-y-2">
                      <p className="text-xs font-extrabold text-white tracking-wide uppercase drop-shadow">
                        {isPlayingPreview ? '"Upgrade Your Rotation"' : 'Paused'}
                      </p>
                      <div className="flex items-center justify-center gap-1 h-8">
                        {[14, 26, 18, 30, 16, 24, 12, 22].map((h, idx) => (
                          <div
                            key={idx}
                            className={`w-1.5 rounded-full bg-cyan-300 transition-all duration-300 ${
                              isPlayingPreview ? 'animate-pulse' : 'opacity-40'
                            }`}
                            style={{ height: `${h}px` }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-[10px] text-cyan-200 truncate pr-2">
                        {prompt.ctaText}
                      </span>
                      <button
                        onClick={() => setIsPlayingPreview((p) => !p)}
                        className="w-8 h-8 rounded-full bg-white/15 backdrop-blur border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition shrink-0"
                      >
                        {isPlayingPreview ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AGENT 5: AUTO-PUBLISHING & DISTRIBUTION */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {platformPosts.map((post) => {
                  const Icon =
                    post.id === 'instagram'
                      ? Instagram
                      : post.id === 'youtube'
                      ? Youtube
                      : Linkedin;
                  return (
                    <div key={post.id} className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 font-bold text-white text-sm">
                            <Icon className="w-4 h-4 text-cyan-400" /> {post.platform}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              post.status === 'Published'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                                : post.status === 'Scheduled'
                                ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                                : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
                            }`}
                          >
                            {post.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{post.caption}</p>
                        <div className="flex flex-wrap gap-1">
                          {post.hashtags.map((h) => (
                            <span key={h} className="text-[11px] text-cyan-300/90">
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400 space-y-1">
                        <p className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-violet-400" /> {post.recommendedTime}
                        </p>
                        <p className="text-emerald-300 font-medium">{post.reachEstimate}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={onPublishAll}
                  disabled={isPublishing || platformPosts.every((p) => p.status === 'Published')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60 transition"
                >
                  {platformPosts.every((p) => p.status === 'Published') ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> All Platforms Published!
                    </>
                  ) : isPublishing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Publishing Live...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Publish to All Platforms
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
