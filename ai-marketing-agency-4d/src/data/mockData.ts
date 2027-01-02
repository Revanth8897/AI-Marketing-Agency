import {
  AgentMeta,
  Competitor,
  CompetitorAudit,
  PlatformPost,
  VideoPrompt,
} from '../types';

export const AGENTS_META: AgentMeta[] = [
  {
    id: 1,
    shortTitle: 'Discovery',
    title: 'Competitor Discovery Agent',
    subtitle: 'Scans live SERPs, marketplaces & social graphs to isolate top rivals.',
    color: '#22d3ee',
    position: [-5.6, -0.35, -0.8],
  },
  {
    id: 2,
    shortTitle: 'Audit & Scrape',
    title: 'Deep Audit & Social Scraper Agent',
    subtitle: 'Extracts positioning, services, contact intel & viral reel benchmarks.',
    color: '#38bdf8',
    position: [-2.8, 0.25, 0.35],
  },
  {
    id: 3,
    shortTitle: 'Prompt Engine',
    title: 'Video Prompt Generator Agent',
    subtitle: 'Synthesizes audit signals into a production-ready AI video blueprint.',
    color: '#8b5cf6',
    position: [0, 0.55, 0.85],
  },
  {
    id: 4,
    shortTitle: 'Video Render',
    title: 'Video Creation & Asset Agent',
    subtitle: 'Orchestrates script, visuals, voiceover, subtitles & final 9:16 asset.',
    color: '#a855f7',
    position: [2.8, 0.25, 0.35],
  },
  {
    id: 5,
    shortTitle: 'Auto-Publish',
    title: 'Auto-Publishing & Distribution Agent',
    subtitle: 'Deploys natively across Reels, Shorts & LinkedIn at peak velocity.',
    color: '#10b981',
    position: [5.6, -0.35, -0.8],
  },
];

function extractBrandSeed(query: string): { brand: string; niche: string } {
  const cleaned = query.trim().toLowerCase();
  if (cleaned.includes('cloth') || cleaned.includes('apparel') || cleaned.includes('fashion') || cleaned.includes('xyz')) {
    return { brand: 'XYZ Clothing', niche: 'Apparel & Streetwear' };
  }
  if (cleaned.includes('coffee') || cleaned.includes('cafe')) {
    return { brand: 'RoastLab', niche: 'Specialty Coffee' };
  }
  if (cleaned.includes('fit') || cleaned.includes('gym')) {
    return { brand: 'ApexPulse', niche: 'Fitness & Activewear' };
  }
  const cleanLabel = query
    .replace(/^https?:\/\/(www\.)?/, '')
    .split(/[./,]/)[0]
    .trim();
  const formatted = cleanLabel ? cleanLabel.charAt(0).toUpperCase() + cleanLabel.slice(1) : 'NovaBrand';
  return { brand: formatted, niche: 'D2C Lifestyle Brand' };
}

export function generateCompetitors(query: string, locationInput: string): Competitor[] {
  const { brand, niche } = extractBrandSeed(query);
  const location = locationInput.trim() || 'Hyderabad, India';
  const isClothing = niche.includes('Apparel');

  if (isClothing) {
    return [
      {
        id: 'comp-1',
        name: 'Aurelia Thread Co.',
        domain: 'aureliathread.in',
        location,
        relevanceScore: 98,
        whyCompete: 'Dominates short-form Reels for urban streetwear & festive capsule drops in the exact same price bracket.',
        category: niche,
        instagramHandle: '@aureliathread.co',
        followers: '148K',
      },
      {
        id: 'comp-2',
        name: 'Kora Collective',
        domain: 'koracollective.com',
        location,
        relevanceScore: 94,
        whyCompete: 'High repeat-buyer loyalty driven by linen basics, creator try-on hauls, and rapid local delivery.',
        category: niche,
        instagramHandle: '@koracollective',
        followers: '112K',
      },
      {
        id: 'comp-3',
        name: 'Deccan Loom Lab',
        domain: 'deccanloom.in',
        location,
        relevanceScore: 91,
        whyCompete: 'Strong organic search visibility for breathable everyday fits tailored to South Asian climates.',
        category: niche,
        instagramHandle: '@deccanloomlab',
        followers: '89K',
      },
      {
        id: 'comp-4',
        name: 'Verve Studio Wear',
        domain: 'vervestudiowear.com',
        location,
        relevanceScore: 87,
        whyCompete: 'Aggressive Meta ad spend using split-screen styling hooks and 3-second transformation reels.',
        category: niche,
        instagramHandle: '@vervestudiowear',
        followers: '204K',
      },
      {
        id: 'comp-5',
        name: 'Monolith Basics',
        domain: 'monolithbasics.co',
        location,
        relevanceScore: 84,
        whyCompete: 'Directly overlaps with heavyweight tee and minimalist overshirt audiences searching for clean silhouettes.',
        category: niche,
        instagramHandle: '@monolithbasics',
        followers: '73K',
      },
    ];
  }

  return [
    {
      id: 'comp-1',
      name: `${brand} Vanguard`,
      domain: `${brand.toLowerCase()}vanguard.com`,
      location,
      relevanceScore: 97,
      whyCompete: `Top-ranking local & organic competitor in ${niche} with high-velocity short-form video funnels.`,
      category: niche,
      instagramHandle: `@${brand.toLowerCase()}vanguard`,
      followers: '124K',
    },
    {
      id: 'comp-2',
      name: 'PulseCraft Studio',
      domain: 'pulsecraft.io',
      location,
      relevanceScore: 93,
      whyCompete: `Targets identical buyer intent keywords in ${location} with polished creator-led demos.`,
      category: niche,
      instagramHandle: '@pulsecraft.hq',
      followers: '96K',
    },
    {
      id: 'comp-3',
      name: 'Solstice Direct',
      domain: 'solsticedirect.co',
      location,
      relevanceScore: 89,
      whyCompete: 'Aggressive retargeting strategy paired with strong comparison hooks on Reels and Shorts.',
      category: niche,
      instagramHandle: '@solsticedirect',
      followers: '162K',
    },
    {
      id: 'comp-4',
      name: 'Meridian Market',
      domain: 'meridianmarket.in',
      location,
      relevanceScore: 86,
      whyCompete: 'Wins local search packs and leverages community testimonials for high conversion rates.',
      category: niche,
      instagramHandle: '@meridianmarket',
      followers: '64K',
    },
    {
      id: 'comp-5',
      name: 'Kinetix Co.',
      domain: 'kinetixco.com',
      location,
      relevanceScore: 82,
      whyCompete: 'Emerging challenger scaling rapidly via bold visual typography and 15-second launch teasers.',
      category: niche,
      instagramHandle: '@kinetixco',
      followers: '51K',
    },
  ];
}

export function generateAudit(competitor: Competitor): CompetitorAudit {
  return {
    competitorId: competitor.id,
    aboutUs: `${competitor.name} is a fast-growing ${competitor.category.toLowerCase()} brand anchored in ${competitor.location}. Their messaging emphasizes tactile quality, limited-run drops, and effortless daily styling built for mobile-first shoppers who discover brands via short-form video.`,
    location: `${competitor.location} (Flagship Studio + Pan-India D2C Shipping)`,
    coreServices: [
      'Direct-to-Consumer Online Storefront',
      'Limited-Edition Seasonal Capsule Drops',
      'Creator & Micro-Influencer Affiliate Program',
      'Express Same-City Dispatch & Easy Exchanges',
    ],
    contact: {
      email: `hello@${competitor.domain}`,
      phone: '+91 40 4892 1044',
      website: `https://${competitor.domain}`,
    },
    social: {
      instagram: competitor.instagramHandle,
      followers: competitor.followers,
      engagementRate: '4.8% (2.1x industry avg)',
      otherLinks: [
        { platform: 'YouTube Shorts', handle: `@${competitor.name.replace(/\s+/g, '')}` },
        { platform: 'LinkedIn', handle: `linkedin.com/company/${competitor.id}` },
        { platform: 'Pinterest', handle: `in.pinterest.com/${competitor.instagramHandle.replace('@', '')}` },
      ],
    },
    viralReels: [
      {
        id: 'reel-1',
        title: '3-Second Fit Check Transformation',
        hook: '"Stop buying oversized tees that lose shape after 2 washes..."',
        views: '412K',
        likes: '28.4K',
        duration: '0:19',
        gradient: 'from-cyan-500/40 via-slate-900 to-violet-600/40',
      },
      {
        id: 'reel-2',
        title: 'Behind the Fabric Close-Up',
        hook: '"240 GSM combed cotton vs fast fashion — spot the weave difference."',
        views: '289K',
        likes: '19.1K',
        duration: '0:24',
        gradient: 'from-violet-500/40 via-slate-900 to-emerald-500/30',
      },
      {
        id: 'reel-3',
        title: 'Day-to-Night Styling in 15s',
        hook: '"One staple piece, three completely different city looks."',
        views: '194K',
        likes: '12.6K',
        duration: '0:15',
        gradient: 'from-sky-500/40 via-slate-900 to-fuchsia-600/35',
      },
      {
        id: 'reel-4',
        title: 'Founder Drop Story',
        hook: '"We rejected 6 factory samples before launching this exact cut."',
        views: '158K',
        likes: '11.2K',
        duration: '0:27',
        gradient: 'from-emerald-500/35 via-slate-900 to-cyan-600/35',
      },
    ],
  };
}

export function generateVideoPrompt(
  query: string,
  competitor: Competitor,
  customNote: string
): VideoPrompt {
  const { brand } = extractBrandSeed(query);
  const angle = customNote.trim() || 'High-contrast modern luxury with an irresistible launch offer';

  return {
    title: `${brand} × Category Disruptor — "Built to Outlast the Hype"`,
    concept: `A fast-paced 22-second vertical Reel positioned directly against ${competitor.name}'s top-performing Reels, leveraging tactile macro texture shots, kinetic typography, and a bold side-by-side quality reveal. Custom Creative Angle: ${angle}.`,
    hook3Sec: `Visual smash-cut from harsh flat lighting to crisp obsidian studio lighting. Kinetic caption slams on screen: "Why settle for ${competitor.name}'s hype when you can feel this weave?"`,
    scenes: [
      {
        sceneNumber: 1,
        timestamp: '0:00 – 0:03',
        visual: 'Ultra-macro slow-motion drop of signature product onto matte slate surface with subtle cyan rim light.',
        action: 'Instant whip-pan to creator holding product close to lens; bold hook caption animates with bass hit.',
      },
      {
        sceneNumber: 2,
        timestamp: '0:03 – 0:09',
        visual: 'Split-screen comparison: washed-out generic texture on left vs rich, structured detail on right.',
        action: 'Hand stretch-test and crisp close-up texture glide with floating callout pills ("Zero Shrinkage", "Breathable Fit").',
      },
      {
        sceneNumber: 3,
        timestamp: '0:09 – 0:16',
        visual: 'Three rapid beat-synced lifestyle transitions across urban rooftop, coffee bar, and neon evening street.',
        action: 'Dynamic camera push-ins showcasing real movement, natural drape, and confident body language.',
      },
      {
        sceneNumber: 4,
        timestamp: '0:16 – 0:22',
        visual: 'Minimal dark studio end-frame with hero product floating above glowing violet-cyan ring.',
        action: 'Logo lockup fades in with pulsing CTA badge and urgent limited-drop countdown text.',
      },
    ],
    cameraAndLighting:
      'Shot on virtual 35mm anamorphic lens, f/1.8 shallow depth of field, 60fps speed-ramped to 24fps. Deep obsidian shadows (#050816) sculpted with crisp cyan (#22d3ee) edge-lights and soft violet (#8b5cf6) ambient bounce. Subtle film grain for tactile authenticity.',
    voiceoverScript:
      `"You already know how fast ordinary drops fade. We engineered ${brand} to feel different from the very first second. Heavyweight comfort, razor-clean silhouette, and built for the city you move through every day. Skip the hype—upgrade your everyday rotation before the first batch sells out. Tap the link to claim your launch drop."`,
    musicMood: 'Futuristic minimal electronic beat at 118 BPM with deep sub-bass pulse, crisp hi-hat risers, and a clean drop at 0:03.',
    ctaText: `Shop the ${brand} Drop — Link in Bio • Limited First Run`,
  };
}

export function generatePlatformPosts(
  query: string,
  competitor: Competitor,
  prompt: VideoPrompt
): PlatformPost[] {
  const { brand } = extractBrandSeed(query);
  const tag = brand.replace(/\s+/g, '');

  return [
    {
      id: 'instagram',
      platform: 'Instagram Reels',
      caption: `${prompt.hook3Sec.replace(/.*?"(.*)"/, '$1')} ⚡ Crafted for everyday icons. Drop live now—tap the link in bio before Batch #01 sells out.`,
      hashtags: [`#${tag}`, '#StreetwearIndia', '#StyleUpgrade', '#NewDrop', '#ReelMarketing'],
      recommendedTime: 'Today • 7:15 PM IST (Peak Engagement Window)',
      status: 'Ready',
      reachEstimate: '42K – 68K Est. Views',
    },
    {
      id: 'youtube',
      platform: 'YouTube Shorts',
      caption: `Why ${brand} is outperforming ${competitor.name} in quality & fit — 22-second breakdown. Full collection linked in pinned comment.`,
      hashtags: [`#${tag}`, '#Shorts', '#FashionComparison', '#D2CBrand'],
      recommendedTime: 'Today • 8:30 PM IST (High Retention Slot)',
      status: 'Ready',
      reachEstimate: '28K – 51K Est. Views',
    },
    {
      id: 'linkedin',
      platform: 'LinkedIn',
      caption: `How we used our 5-Agent AI Marketing Pipeline to turn competitor signals from ${competitor.name} into a studio-grade launch video for ${brand} in under 90 seconds.`,
      hashtags: ['#AIMarketing', '#GrowthEngineering', '#D2C', '#Automation'],
      recommendedTime: 'Tomorrow • 9:45 AM IST (Decision-Maker Peak)',
      status: 'Ready',
      reachEstimate: '9K – 16K Est. Impressions',
    },
  ];
}
