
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
