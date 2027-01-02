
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
import ResultsDashboard from "./components/ResultsDashboard";

import {
  createCompetitor,
  getCompetitorPosts,
  type CompetitorResponse,
  type CollectionResponse,
} from "./services/api";

function App() {
  const [companyName, setCompanyName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [error, setError] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);

  const [competitor, setCompetitor] =
    useState<CompetitorResponse | null>(null);

  const [collection, setCollection] =
    useState<CollectionResponse | null>(null);

  // Poll the backend for actual collection results.
  useEffect(() => {
    if (!competitor || !isExtracting) return;

    let active = true;
    let timer: number | undefined;

    const pollCollection = async () => {
      try {
        const result = await getCompetitorPosts(competitor.id);

        if (!active) return;

        setCollection(result);

        const status =
          result.status ?? result.collection_status ?? "pending";

        if (status === "completed" || status === "failed") {
          setIsExtracting(false);
          return;
        }

        timer = window.setTimeout(pollCollection, 2000);
      } catch (err) {
        if (!active) return;

        console.error("Collection polling failed:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve collection results."
        );

        setIsExtracting(false);
      }
    };

    pollCollection();

    return () => {
      active = false;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [competitor, isExtracting]);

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
    setCollection(null);
    setCompetitor(null);
    setIsExtracting(true);

    try {
      // Backend creates the competitor, discovers profiles,
      // and schedules social collection automatically.
      const result = await createCompetitor({
        name: companyName.trim(),
        website_url: normalizedUrl,
      });

      setCompetitor(result);

      // If website discovery failed, collection was not scheduled.
      if (result.discovery_status === "failed") {
        setCollection({
          competitor_id: result.id,
          status: "failed",
          total_posts: 0,
          posts: [],
          error: "Website social profile discovery failed.",
        });

        setIsExtracting(false);
      }
    } catch (err) {
      console.error("Extraction failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during extraction."
      );

      setIsExtracting(false);
    }
  };

  const handleBack = () => {
    setCompetitor(null);
    setCollection(null);
    setIsExtracting(false);
    setCompanyName("");
    setWebsiteUrl("");
    setError("");
  };

  if (competitor && collection && !isExtracting) {
    return (
      <ResultsDashboard
        competitor={competitor}
        collection={collection}
        onBack={handleBack}
      />
    );
  }

  if (isExtracting) {
    return <ExtractionScreen companyName={companyName} />;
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
