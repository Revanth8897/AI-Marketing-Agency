
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Globe2,
  Sparkles,
  Orbit,
  ShieldCheck,
} from "lucide-react";

import ExtractionScreen from "./components/ExtractionScreen";

import {
  runFullPipeline,
  type PipelineAdResult,
} from "./services/api";

function App() {
  const [companyName, setCompanyName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [error, setError] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [stepStatus, setStepStatus] = useState("Starting...");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [adResult, setAdResult] = useState<PipelineAdResult | null>(null);

  useEffect(() => {
    if (!isExtracting) return;
    setElapsedSeconds(0);
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isExtracting]);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!companyName.trim() || !websiteUrl.trim()) {
      setError("Please enter both company name and website URL.");
      return;
    }

    let normalizedUrl = websiteUrl.trim();

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      const url = new URL(normalizedUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Invalid URL");
      }

      normalizedUrl = url.toString();
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    setError("");
    setAdResult(null);
    setIsExtracting(true);
    setStepStatus("1/3 Scraping website...");

    try {
      const result = await runFullPipeline(normalizedUrl, setStepStatus);
      setAdResult(result);
    } catch (err) {
      console.error("Pipeline failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during pipeline execution."
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleBack = () => {
    setAdResult(null);
    setIsExtracting(false);
    setCompanyName("");
    setWebsiteUrl("");
    setError("");
  };

  if (adResult && !isExtracting) {
    const videoSrc = adResult.video_url ? `http://127.0.0.1:8001${adResult.video_url}` : null;
    return (
      <main className="min-h-screen bg-[#050505] px-6 py-10 text-white lg:px-12">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-violet-400">Generated Video Advertisement</p>
              <h1 className="text-2xl font-semibold">{adResult.strategy?.campaign_title || adResult.website_name}</h1>
            </div>
            <button
              onClick={handleBack}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/10"
            >
              Generate Another
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-[11px] text-white/50">1. Web Scraper (:8000)</p>
              <p className="mt-1 text-lg font-semibold">{adResult.timings.scraperSeconds}s</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-[11px] text-white/50">2. Social Collector (:8002)</p>
              <p className="mt-1 text-lg font-semibold">{adResult.timings.competitorSeconds}s</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-[11px] text-white/50">3. Ad & Video (:8001)</p>
              <p className="mt-1 text-lg font-semibold">{adResult.timings.adGenSeconds}s</p>
            </div>
            <div className="rounded-xl border border-violet-500/40 bg-violet-500/15 p-3">
              <p className="text-[11px] text-violet-300">Total End-to-End</p>
              <p className="mt-1 text-lg font-semibold text-violet-200">{adResult.timings.totalSeconds}s</p>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              {videoSrc ? (
                <video
                  src={videoSrc}
                  controls
                  autoPlay
                  className="mx-auto max-h-[540px] rounded-xl"
                />
              ) : (
                <p className="text-sm text-white/60">No video rendered.</p>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="mb-2 text-sm font-semibold text-violet-300">Strategy</h2>
                <p className="text-sm text-white/80"><strong>Hook:</strong> {adResult.strategy?.hook_line}</p>
                <p className="mt-1 text-sm text-white/80"><strong>CTA:</strong> {adResult.strategy?.cta_text}</p>
                <p className="mt-1 text-xs text-white/50">
                  Template: {adResult.strategy?.template_type} · Music: {adResult.strategy?.music_mood}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="mb-3 text-sm font-semibold text-violet-300">Storyboard Scenes</h2>
                <div className="space-y-2">
                  {(adResult.storyboard?.scenes ?? []).map((scene) => (
                    <div key={scene.scene_id} className="rounded-lg bg-black/40 p-3 text-xs">
                      <span className="font-semibold uppercase text-violet-400">
                        {scene.scene_type} ({scene.duration}s)
                      </span>
                      <p className="mt-1 font-medium text-white">{scene.headline}</p>
                      {scene.voiceover && <p className="mt-1 text-white/60">“{scene.voiceover}”</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isExtracting) {
    return (
      <ExtractionScreen
        companyName={`${companyName || websiteUrl} — ${stepStatus} (${elapsedSeconds}s)`}
      />
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="grid-overlay" />
      </div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-12"
      >
        <div className="flex items-center gap-3">
          <div className="brand-icon">
            <Orbit size={21} />
          </div>

          <span className="text-sm font-semibold tracking-[0.22em]">
            CONTENT<span className="text-violet-400">INTELLIGENCE</span>
          </span>
        </div>
      </motion.header>

      {/* Main content */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-100px)] max-w-5xl flex-col items-center justify-center px-6 pb-20 pt-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-10 text-center"
        >
          <div className="mb-5 flex items-center justify-center gap-2">
            <Sparkles size={14} className="text-violet-400" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-violet-300">
              Competitor intelligence engine
            </span>

            <Sparkles size={14} className="text-violet-400" />
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            Discover what
            <br />
            <span className="gradient-text">your competitors</span>
            <br />
            are creating.
          </h1>
        </motion.div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          onSubmit={handleSubmit}
          className="w-full max-w-xl rounded-2xl border border-white/[0.10] bg-white/[0.035] p-5 shadow-[0_20px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8"
        >
          <div className="mb-7">
            <h2 className="text-lg font-medium">
              Start a new extraction
            </h2>

            <p className="mt-1 text-xs text-white/40">
              Enter your competitor's company details.
            </p>
          </div>

          <label className="mb-2 block text-xs font-medium text-white/65">
            COMPANY NAME
          </label>

          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. ZARA"
            className="form-input mb-5"
            disabled={isExtracting}
          />

          <label className="mb-2 block text-xs font-medium text-white/65">
            COMPANY WEBSITE
          </label>

          <div className="relative mb-6">
            <Globe2
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
            />

            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://www.example.com"
              className="form-input pl-11"
              disabled={isExtracting}
            />
          </div>

          {error && (
            <p className="mb-4 break-words text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="extract-button group flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 text-sm font-semibold text-white"
          >
            <Sparkles size={17} />
            Start Extraction
            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </button>

          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-white/35">
            <ShieldCheck size={14} />

            <span>
              Public profile discovery · Last 150 days · Top 20 posts
            </span>
          </div>
        </motion.form>
      </section>
    </main>
  );
}

export default App;
