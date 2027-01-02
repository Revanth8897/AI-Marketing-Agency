
const API_BASE_URL = "/api/v1";

// ─── Competitor ─────────────────────────────────────

export interface CompetitorCreate {
  name: string;
  website_url: string;
}

export interface CompetitorResponse {
  id: number;
  name: string;
  website_url: string;
  social_profiles: Record<string, string | null>;
  discovery_status: string;
}

// ─── Social profiles ─────────────────────────────────

export interface SocialProfiles {
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  twitter?: string | null;
  linkedin?: string | null;
}

// ─── Collection ───────────────────────────────────────

export type CollectionStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export interface PostMetrics {
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  reach: number | null;
}

export interface PostMedia {
  media_type: "image" | "video" | "document" | "unknown";
  media_url: string | null;
  thumbnail_url: string | null;
  position: number | null;
}

export interface SocialPost {
  platform: "instagram" | "youtube" | "tiktok" | "facebook" | "x";
  post_id: string | null;
  post_url: string;
  account_name: string | null;
  caption: string | null;
  hashtags: string[];
  published_at: string | null;
  media_type:
  | "video"
  | "reel"
  | "image"
  | "carousel"
  | "text"
  | "document"
  | "short"
  | "unknown";
  media_items: PostMedia[];
  metrics: PostMetrics;
  performance_score: number | null;
}

export interface CollectionResponse {
  competitor_id: number;
  collection_status?: CollectionStatus;
  status?: CollectionStatus;
  total_posts: number;
  posts: SocialPost[];
  error?: string;
}

// ─── API helper ──────────────────────────────────────

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `API request failed (${response.status}): ${errorText}`
    );
  }

  return response.json() as Promise<T>;
}

// ─── Create competitor ───────────────────────────────

export function createCompetitor(
  data: CompetitorCreate
): Promise<CompetitorResponse> {
  return apiRequest<CompetitorResponse>("/competitors/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ─── Retrieve collection ─────────────────────────────

export function getCompetitorPosts(
  competitorId: number
): Promise<CollectionResponse> {
  return apiRequest<CollectionResponse>(
    `/competitors/${competitorId}/posts`
  );
}

// ─── Media preview URL ───────────────────────────────

export function getMediaPreviewUrl(
  competitorId: number,
  postId: string,
  position: number
): string {
  return (
    `${API_BASE_URL}/competitors/${competitorId}` +
    `/posts/${encodeURIComponent(postId)}/media/${position}`
  );
}

// ─── Media download URL ──────────────────────────────

export function getMediaDownloadUrl(
  competitorId: number,
  postId: string,
  position: number
): string {
  return (
    `${API_BASE_URL}/competitors/${competitorId}` +
    `/posts/${encodeURIComponent(postId)}/media/${position}/download`
  );
}

// ─── 3-Backend Pipeline (8000 -> 8002 -> 8001) ───────

const SCRAPER_URL = "http://127.0.0.1:8000";
const COMPETITOR_URL = "http://127.0.0.1:8002";
const AD_GEN_URL = "http://127.0.0.1:8001";

export interface PipelineAdResult {
  website_name: string;
  analysis: Record<string, unknown>;
  strategy: {
    campaign_title?: string;
    core_message?: string;
    hook_line?: string;
    cta_text?: string;
    template_type?: string;
    music_mood?: string;
  };
  storyboard: {
    duration?: number;
    aspect_ratio?: string;
    scenes?: Array<{
      scene_id: number;
      duration: number;
      scene_type: string;
      headline: string;
      subtext?: string;
      animation?: string;
      voiceover?: string;
    }>;
  };
  storyboard_path: string;
  video_path: string | null;
  video_url: string | null;
  scraped?: {
    source_website?: Record<string, unknown>;
    similar_websites?: Array<Record<string, unknown>>;
  };
  competitor_social_data?: Array<Record<string, unknown>>;
  timings: {
    scraperSeconds: number;
    competitorSeconds: number;
    adGenSeconds: number;
    totalSeconds: number;
  };
}

export async function runFullPipeline(
  websiteUrl: string,
  onStep?: (step: string) => void
): Promise<PipelineAdResult> {
  const totalStart = performance.now();

  // 1. Web Scraping Backend (Port 8000)
  onStep?.("1/3 Scraping website & discovering similar businesses...");
  const t1 = performance.now();
  const scrapeRes = await fetch(`${SCRAPER_URL}/scrape`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: websiteUrl, max_sites: 2 }),
  });
  if (!scrapeRes.ok) {
    throw new Error(`Web scraper error (${scrapeRes.status}): ${await scrapeRes.text()}`);
  }
  const scrapedData = await scrapeRes.json();
  const scraperSeconds = Number(
    (scrapedData.duration_seconds ?? (performance.now() - t1) / 1000).toFixed(2)
  );

  // Pick the best 3 websites: source_website + top 2 richest similar_websites
  const bestUrls: string[] = [];
  if (scrapedData?.source_website?.website_url) {
    bestUrls.push(scrapedData.source_website.website_url);
  }

  const scoredSimilar = (scrapedData?.similar_websites ?? [])
    .filter((site: Record<string, unknown>) => site?.website_url && !site?.error)
    .map((site: Record<string, unknown>) => {
      const services = Array.isArray(site.services) ? site.services.length : 0;
      const hasLocation =
        typeof site.location === "string" &&
        site.location.length > 0 &&
        !site.location.toLowerCase().includes("not ");
      const hasReviews =
        typeof site.reviews_summary === "string" &&
        site.reviews_summary.length > 0 &&
        !site.reviews_summary.toLowerCase().includes("not ");
      const score = services + (hasLocation ? 2 : 0) + (hasReviews ? 2 : 0);
      return { url: String(site.website_url), score };
    })
    .sort((a: { score: number }, b: { score: number }) => b.score - a.score);

  for (const item of scoredSimilar) {
    if (!bestUrls.includes(item.url)) {
      bestUrls.push(item.url);
    }
    if (bestUrls.length >= 3) break;
  }

  // 2. Competitor Content Intelligence Backend (Port 8002)
  onStep?.(`2/3 Collecting social profiles & posts for top ${bestUrls.length} sites...`);
  const t2 = performance.now();
  let socialData: Array<Record<string, unknown>> = [];
  let socialPosts: Array<Record<string, unknown>> = [];
  let competitorSeconds = 0;
  if (bestUrls.length > 0) {
    try {
      const compRes = await fetch(`${COMPETITOR_URL}/api/v1/discovery/collect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ website_urls: bestUrls, limit: 5 }),
      });
      if (compRes.ok) {
        const compJson = await compRes.json();
        socialData = compJson.websites ?? [];
        socialPosts = compJson.posts ?? [];
        competitorSeconds = Number(
          (compJson.duration_seconds ?? (performance.now() - t2) / 1000).toFixed(2)
        );
      }
    } catch {
      competitorSeconds = Number(((performance.now() - t2) / 1000).toFixed(2));
    }
  }

  // 3. Advertisement Generation Backend (Port 8001)
  onStep?.("3/3 Generating ad strategy, images, voiceover & MP4...");
  const t3 = performance.now();
  const adRes = await fetch(
    `${AD_GEN_URL}/advertisements/from-scraped?duration_seconds=15&aspect_ratio=9%3A16&render_video=true`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_website: scrapedData.source_website,
        business_type: scrapedData.business_type ?? "",
        similar_websites: scrapedData.similar_websites ?? [],
        competitor_social_data: socialData,
        competitor_posts: socialPosts,
      }),
    }
  );
  if (!adRes.ok) {
    throw new Error(`Ad generator error (${adRes.status}): ${await adRes.text()}`);
  }
  const adResult = await adRes.json();
  const adGenSeconds = Number(
    (adResult.duration_seconds ?? (performance.now() - t3) / 1000).toFixed(2)
  );
  const totalSeconds = Number(((performance.now() - totalStart) / 1000).toFixed(2));

  return {
    ...adResult,
    scraped: scrapedData,
    competitor_social_data: socialData,
    timings: {
      scraperSeconds,
      competitorSeconds,
      adGenSeconds,
      totalSeconds,
    },
  };
}
