export type TrustBadge =
  | 'kyc'
  | 'govtId'
  | 'photo'
  | 'mobile'
  | 'income'
  | 'profession'
  | 'family'
  | 'police';

export type AiMatchScores = {
  overall: number;
  personality: number;
  familyValues: number;
  lifestyle: number;
  career: number;
  horoscope?: number;
};

export type Profile = {
  id: string;
  name: string;
  age: number;
  city: string;
  state?: string;
  country?: string;
  profession: string;
  education: string;
  religion: string;
  caste: string;
  about: string;
  image: number;
  verified: boolean;
  isPremium: boolean;
  isNew?: boolean;
  distanceKm?: number;
  height?: string;
  salary?: string;
  language?: string;
  diet?: string;
  manglik?: boolean;
  divorcee?: boolean;
  nri?: boolean;
  gender?: 'bride' | 'groom';
  trustBadges?: TrustBadge[];
  aiScores?: AiMatchScores;
  hasVideoIntro?: boolean;
};

export type ChatMessage = {
  id: string;
  text: string;
  sent: boolean;
  time: string;
  read?: boolean;
  type?: 'text' | 'voice' | 'photo' | 'location' | 'gif' | 'file';
  mediaUri?: string;
  durationSec?: number;
  disappearing?: boolean;
};

export type Chat = {
  id: string;
  profileId: string;
  messages: ChatMessage[];
  online: boolean;
  typing?: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: number | null;
  imageUri?: string | null;
  isPremium: boolean;
  premiumTier?: PremiumTier;
  profileCompletion: number;
  city: string;
  profession: string;
  education?: string;
  religion?: string;
  caste?: string;
  about?: string;
  age?: number | null;
  height?: string;
  salary?: string;
  language?: string;
  diet?: string;
  aiMatchScore?: number;
  dailyNewMatches?: number;
};

export type MatchTab = 'all' | 'new' | 'shortlisted' | 'premium';

export type ProfileFilter = 'all' | 'premium' | 'verified' | 'nearby';

export type AdvancedFilters = {
  ageMin: number;
  ageMax: number;
  height?: string;
  religion?: string;
  caste?: string;
  education?: string;
  profession?: string;
  salary?: string;
  city?: string;
  state?: string;
  country?: string;
  language?: string;
  diet?: string;
  manglik?: boolean | null;
  divorcee?: boolean | null;
  nri?: boolean | null;
  nearbyOnly?: boolean;
};

export type PartnerPreferences = AdvancedFilters;

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  icon:
    | 'heart'
    | 'chatbubble'
    | 'shield-checkmark'
    | 'person'
    | 'ribbon'
    | 'eye'
    | 'star'
    | 'gift'
    | 'calendar';
  read: boolean;
  profileId?: string;
  type?:
    | 'view'
    | 'like'
    | 'match'
    | 'shortlist'
    | 'daily'
    | 'anniversary'
    | 'birthday';
};

export type PremiumTier = 'gold' | 'platinum' | 'diamond' | 'vip';

export type StoryItem = {
  id: string;
  name: string;
  image: number;
  type: 'married' | 'verified' | 'daily' | 'wedding';
  viewed?: boolean;
};

export type WeddingService = {
  id: string;
  title: string;
  icon: string;
  description: string;
  category:
    | 'venue'
    | 'pandit'
    | 'photo'
    | 'decor'
    | 'catering'
    | 'invite'
    | 'jewellery'
    | 'budget';
};

export type SwipeAction = 'skip' | 'interested' | 'super' | 'premium';
