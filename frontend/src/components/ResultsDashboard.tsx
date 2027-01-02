import { useMemo } from "react";
import { motion } from "motion/react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  Download,
  Eye,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Play,
  TrendingUp,
} from "lucide-react";

import {
  type CompetitorResponse,
  type CollectionResponse,
  type SocialPost,
  getMediaPreviewUrl,
  getMediaDownloadUrl,
} from "../services/api";

interface ResultsDashboardProps {
  competitor: CompetitorResponse;
  collection: CollectionResponse;
  onBack: () => void;
}

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";

  return new Intl.NumberFormat("en", {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatDate(value: string | null): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function platformLabel(platform: string): string {
  const labels: Record<string, string> = {
    instagram: "Instagram",
    youtube: "YouTube",
    tiktok: "TikTok",
    facebook: "Facebook",
    x: "X",
  };

  return labels[platform] ?? platform;
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-white/45">
      <span className="text-violet-300">{icon}</span>
      <span>{value}</span>
      <span>{label}</span>
    </div>
  );
}

function PostCard({
  post,
  competitorId,
  index,
}: {
  post: SocialPost;
  competitorId: number;
  index: number;
}) {
  const validMedia = post.media_items.filter(
    (media) =>
      media.position !== null &&
      media.position !== undefined &&
      post.post_id
  );

  const primaryMedia = validMedia[0];

  const previewUrl = primaryMedia && post.post_id
    ? getMediaPreviewUrl(
        competitorId,
        post.post_id,
        primaryMedia.position!
      )
    : null;

  const downloadUrl = primaryMedia && post.post_id
    ? getMediaDownloadUrl(
        competitorId,
        post.post_id,
        primaryMedia.position!
      )
    : null;

  const isVideo =
    primaryMedia?.media_type === "video" ||
    post.media_type === "video" ||
    post.media_type === "reel" ||
    post.media_type === "short";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.4) }}
      className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.035] transition-colors hover:border-violet-400/30"
    >
      {/* Media preview */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#101014]">
        {previewUrl && isVideo && (
          <video
            src={previewUrl}
            poster={primaryMedia?.thumbnail_url ?? undefined}
            controls
            preload="metadata"
            playsInline
            className="h-full w-full object-cover"
          />
        )}

        {previewUrl && !isVideo && primaryMedia?.media_type === "image" && (
          <img
            src={previewUrl}
            alt="Competitor social media post"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}

        {!previewUrl && primaryMedia?.thumbnail_url && (
          <img
            src={primaryMedia.thumbnail_url}
            alt="Post thumbnail"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}

        {!previewUrl && !primaryMedia?.thumbnail_url && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-white/25">
            {isVideo ? <Play size={32} /> : <ImageIcon size={32} />}
            <span className="text-xs">Preview unavailable</span>
          </div>
        )}

        <div className="absolute left-3 top-3 rounded-lg border border-white/10 bg-black/65 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-white/80 backdrop-blur">
          {platformLabel(post.platform)}
        </div>

        <div className="absolute right-3 top-3 rounded-lg border border-white/10 bg-black/65 px-3 py-1.5 text-[10px] text-violet-200 backdrop-blur">
          #{index + 1}
        </div>
      </div>

      {/* Post details */}
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-white/65">
            {post.account_name || "Unknown account"}
          </span>

          <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-white/35">
            <CalendarDays size={12} />
            {formatDate(post.published_at)}
          </span>
        </div>

        <p className="mb-4 line-clamp-3 min-h-[60px] text-sm leading-6 text-white/75">
          {post.caption || "No caption available for this post."}
        </p>

        {post.hashtags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {post.hashtags.slice(0, 5).map((tag, tagIndex) => (
              <span
                key={`${tag}-${tagIndex}`}
                className="rounded-md bg-violet-400/10 px-2 py-1 text-[10px] text-violet-300"
              >
                {tag.startsWith("#") ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        )}

        <div className="mb-4 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-4">
          <Metric
            icon={<Eye size={14} />}
            label="Views"
            value={formatNumber(post.metrics?.views)}
          />
          <Metric
            icon={<Heart size={14} />}
            label="Likes"
            value={formatNumber(post.metrics?.likes)}
          />
          <Metric
            icon={<MessageCircle size={14} />}
            label="Comments"
            value={formatNumber(post.metrics?.comments)}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="text-[11px] text-white/35">
            Performance score:{" "}
            <span className="text-violet-300">
              {post.performance_score ?? "—"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={post.post_url}
              target="_blank"
              rel="noreferrer"
              className="text-white/45 transition hover:text-white"
              title="Open original post"
            >
              <ArrowUpRight size={17} />
            </a>

            {downloadUrl && (
              <a
                href={downloadUrl}
                className="flex items-center gap-2 rounded-lg bg-violet-500/15 px-3 py-2 text-xs font-medium text-violet-200 transition hover:bg-violet-500/25"
                title="Download media"
              >
                <Download size={14} />
                Download
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function ResultsDashboard({
  competitor,
  collection,
  onBack,
}: ResultsDashboardProps) {
  const posts = useMemo(() => {
    return [...(collection.posts ?? [])].sort(
      (a, b) =>
        (b.performance_score ?? -1) -
        (a.performance_score ?? -1)
    );
  }, [collection.posts]);

  const profiles = Object.entries(competitor.social_profiles ?? {})
    .filter(([, value]) => typeof value === "string" && value.length > 0) as [
      string,
      string
    ][];

  const status = collection.status ?? collection.collection_status ?? "pending";

  const totalLikes = posts.reduce(
    (sum, post) => sum + (post.metrics?.likes ?? 0),
    0
  );

  const totalViews = posts.reduce(
    (sum, post) => sum + (post.metrics?.views ?? 0),
    0
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050505] px-5 py-8 text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none fixed inset-0">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="grid-overlay" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-12 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-[10px] uppercase tracking-[0.35em] text-violet-300">
              Competitor intelligence
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {competitor.name}
            </h1>
            <a
              href={competitor.website_url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-2 text-xs text-white/40 hover:text-violet-300"
            >
              {competitor.website_url}
              <ArrowUpRight size={13} />
            </a>
          </div>

          <button
            onClick={onBack}
            className="rounded-xl border border-white/10 px-4 py-3 text-xs text-white/65 transition hover:border-violet-400/40 hover:text-white"
          >
            New extraction
          </button>
        </header>

        {/* Overview */}
        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="dashboard-stat">
            <span className="dashboard-stat-label">Posts collected</span>
            <strong>{collection.total_posts ?? posts.length}</strong>
            <span className="dashboard-stat-caption">Available posts</span>
          </div>

          <div className="dashboard-stat">
            <span className="dashboard-stat-label">Total views</span>
            <strong>{formatNumber(totalViews)}</strong>
            <span className="dashboard-stat-caption">Reported views</span>
          </div>

          <div className="dashboard-stat">
            <span className="dashboard-stat-label">Total likes</span>
            <strong>{formatNumber(totalLikes)}</strong>
            <span className="dashboard-stat-caption">Reported likes</span>
          </div>

          <div className="dashboard-stat">
            <span className="dashboard-stat-label">Collection status</span>
            <strong className="text-2xl capitalize">{status}</strong>
            <span className="dashboard-stat-caption">
              {collection.error || "Backend collection status"}
            </span>
          </div>
        </section>

        {/* Discovered profiles */}
        <section className="mb-12">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Discovered platforms</h2>
              <p className="mt-1 text-xs text-white/40">
                Social profiles extracted from the company website
              </p>
            </div>
            <Activity size={19} className="text-violet-300" />
          </div>

          {profiles.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {profiles.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-xs text-white/70 transition hover:border-violet-400/40"
                >
                  <span className="capitalize">{platform}</span>
                  <ArrowUpRight size={13} className="text-violet-300" />
                </a>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-white/[0.08] p-5 text-sm text-white/40">
              No social profile links were returned by discovery.
            </p>
          )}
        </section>

        {/* Posts */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <TrendingUp size={17} className="text-violet-300" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-violet-300">
                  Content intelligence
                </span>
              </div>

              <h2 className="text-2xl font-semibold">Collected content</h2>

              <p className="mt-2 text-xs text-white/40">
                Posts ordered by their available performance score
              </p>
            </div>

            <span className="text-xs text-white/40">
              {posts.length} posts displayed
            </span>
          </div>

          {status === "failed" && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-4 text-sm text-red-200">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Collection failed</p>
                <p className="mt-1 text-xs text-red-200/65">
                  {collection.error || "The backend reported a collection failure."}
                </p>
              </div>
            </div>
          )}

          {posts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <PostCard
                  key={`${post.platform}-${post.post_id ?? index}`}
                  post={post}
                  competitorId={competitor.id}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.09] bg-white/[0.025] px-6 py-16 text-center">
              <ImageIcon
                size={35}
                className="mx-auto mb-5 text-violet-300/60"
              />

              <h3 className="text-lg font-medium">
                {status === "failed"
                  ? "No content was collected"
                  : "No posts available yet"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/40">
                {status === "failed"
                  ? "The collection did not complete successfully. Check the backend logs for the reported error."
                  : "The collection endpoint has not returned any posts. The dashboard will display content when the backend makes it available."}
              </p>
            </div>
          )}
        </section>

        <footer className="mt-16 border-t border-white/[0.08] py-6 text-center text-[10px] tracking-wider text-white/25">
          COMPETITOR CONTENT INTELLIGENCE · DATA FROM PUBLIC SOCIAL PROFILES
        </footer>
      </div>
    </main>
  );
}
