export type WorkflowStep = 0 | 1 | 2 | 3 | 4 | 5;

export interface AgentMeta {
  id: Exclude<WorkflowStep, 0>;
  shortTitle: string;
  title: string;
  subtitle: string;
  color: string;
  position: [number, number, number];
}

export interface SearchInput {
  query: string;
  location: string;
}

export interface Competitor {
  id: string;
  name: string;
  domain: string;
  location: string;
  relevanceScore: number;
  whyCompete: string;
  category: string;
  instagramHandle: string;
  followers: string;
}

export interface ViralReelRef {
  id: string;
  title: string;
  hook: string;
  views: string;
  likes: string;
  duration: string;
  gradient: string;
}

export interface CompetitorAudit {
  competitorId: string;
  aboutUs: string;
  location: string;
  coreServices: string[];
  contact: {
    email: string;
    phone: string;
    website: string;
  };
  social: {
    instagram: string;
    followers: string;
    engagementRate: string;
    otherLinks: { platform: string; handle: string }[];
  };
  viralReels: ViralReelRef[];
}

export interface VideoScene {
  sceneNumber: number;
  timestamp: string;
  visual: string;
  action: string;
}

export interface VideoPrompt {
  title: string;
  concept: string;
  hook3Sec: string;
  scenes: VideoScene[];
  cameraAndLighting: string;
  voiceoverScript: string;
  musicMood: string;
  ctaText: string;
}

export type PublishStatus = 'Ready' | 'Scheduled' | 'Published';

export interface PlatformPost {
  id: 'instagram' | 'youtube' | 'linkedin';
  platform: 'Instagram Reels' | 'YouTube Shorts' | 'LinkedIn';
  caption: string;
  hashtags: string[];
  recommendedTime: string;
  status: PublishStatus;
  reachEstimate: string;
}
