// Topic Generator Types
export interface TopicGeneratorInput {
  industry: string
  targetAudience: string
  contentGoals: string[]
  contentPillars?: string[]
  toneOfVoice?: string
  competitorAccounts?: string[]
  productsToPromote?: string[]
  upcomingEvents?: string[]
}

export interface ContentIdea {
  dayNumber: number
  title: string
  contentType: string
  platformRecommendation: string[]
  contentPillar: string
  hookLine: string
  keyPoints: string[]
  callToAction: string
  engagementPrediction: string
  bestPostingTime: string
}

// Caption Writer Types
export interface CaptionWriterInput {
  contentTopic: string
  platforms: string[]
  keyMessage?: string
  tone?: string
  includeEmoji?: 'yes' | 'no' | 'moderate'
  ctaType?: string
  brandVoiceNotes?: string
  hashtagPreference?: 'none' | 'few' | 'standard' | 'maximum'
}

export interface GeneratedCaption {
  platform: string
  caption: string
  characterCount: number
  hashtags: string[]
  hookStrength?: number
  readability?: number
  ctaClarity?: number
  engagementPotential?: number
  threadVersion?: string[]
}

// Hashtag Types
export interface HashtagInput {
  content: string
  platform: string
  strategy?: 'maximum_reach' | 'balanced' | 'niche_focused' | 'local'
  location?: string
  industry?: string
  brandedHashtags?: string[]
  hashtagsToAvoid?: string[]
}

export interface HashtagCategory {
  name: string
  hashtags: string[]
  volume?: string
}

export interface HashtagSuggestions {
  categories: HashtagCategory[]
  optimizedSets: {
    name: string
    hashtags: string[]
  }[]
  platformNotes: string
  accessibilityReminder: string
}

// Repurposer Types
export interface RepurposerInput {
  sourceContent: string
  sourceType: 'blog' | 'video' | 'podcast' | 'whitepaper' | 'case_study' | 'newsletter'
  targetPlatforms: string[]
  numberOfPosts?: number
  contentTypes?: string[]
  timeSpread?: '1_week' | '2_weeks' | '1_month'
  linkToInclude?: string
}

export interface RepurposedPost {
  postNumber: number
  postType: string
  platforms: string[]
  publishDay: number
  caption: string
  imageDescription?: string
  slideContents?: string[]
}

export interface RepurposedContent {
  sourceTitle: string
  totalPosts: number
  posts: RepurposedPost[]
  schedule: {
    week: number
    days: {
      day: number
      posts: number[]
    }[]
  }[]
}

// Common Types
export type Platform =
  | 'instagram'
  | 'linkedin'
  | 'twitter'
  | 'facebook'
  | 'tiktok'
  | 'threads'

export type ContentGoal =
  | 'brand_awareness'
  | 'lead_generation'
  | 'community_building'
  | 'product_sales'
  | 'thought_leadership'
  | 'customer_education'

export type Tone =
  | 'professional'
  | 'casual'
  | 'inspirational'
  | 'informative'
  | 'humorous'
  | 'educational'
  | 'promotional'
