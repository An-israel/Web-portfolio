// ============================================================
// Aniekan Israel — personal portfolio types
// ============================================================

import type { BriefAnswers, BriefStatus } from '@/lib/brief';

export type ProjectCategory = 'Client Website' | 'AI Product' | 'SaaS' | 'Platform';
export type ProjectStatus = 'Live' | 'In Development' | 'Archived';

export interface WorkProject {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  one_liner: string;
  problem: string;
  architecture: string;
  build_notes: string;
  outcome: string;
  stack: string[];
  role: string;
  year: string;
  status: ProjectStatus;
  live_url: string | null;
  github_url: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  featured: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

// ---------- Designs (visual / graphic-design portfolio) ----------
export type DesignCategory =
  | 'Brand Identity'
  | 'Poster'
  | 'Social Media'
  | 'UI/UX'
  | 'Logo'
  | 'Illustration'
  | 'Other';

export interface Design {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string | null;
  story: string | null;
  dimensions: string | null;
  tools: string[];
  client: string | null;
  year: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  featured: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

// ---------- Coaching / courses ----------
export interface Course {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  curriculum: string[];
  price_naira: number;
  duration: string | null;
  level: string | null;
  featured: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

/** A label from HIRE_PROJECT_TYPES (older inquiries may hold legacy values). */
export type InquiryProjectType = string;


export type InquiryTimeline = 'ASAP' | '2–4 weeks' | '1–3 months' | 'Flexible';

export type InquiryStatus =
  | 'new'
  | 'reviewing'
  | 'replied'
  | 'call_booked'
  | 'won'
  | 'lost'
  | 'archived';

export interface HireInquiry {
  id: string;
  full_name: string;
  email: string;
  company: string | null;
  role_at_company: string | null;
  project_type: InquiryProjectType;
  budget_range: string | null;
  timeline: InquiryTimeline | null;
  description: string;
  how_found: string | null;
  attachments: string[];
  status: InquiryStatus;
  priority: 'high' | 'normal' | 'low';
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export type AvailabilityStatus = 'Available' | 'Limited' | 'Booked';

export interface SiteStats {
  products_shipped: string;
  years_building: string;
  stack_depth: string;
  response_time: string;
}

export interface SiteSettings {
  hero_headline: string;
  hero_subline: string;
  email: string;
  github_url: string | null;
  x_url: string | null;
  linkedin_url: string | null;
  availability_status: AvailabilityStatus;
  resume_url: string | null;
  stats: SiteStats;
  budget_options: string[];
  profile_image_url: string | null;
  /** Logo image; when empty the nav shows the text wordmark. */
  logo_url: string | null;
  about_headline: string;
  about_intro: string;
  about_story: string;
  payment_bank: string;
  payment_account: string;
  payment_name: string;
  whatsapp_number: string;
  /** Home “Approach” paragraph. */
  home_approach: string;
  /** One per line: `Title | body`. */
  about_principles: string;
  /** One per line: `Group: item, item`. */
  about_toolbox: string;
  /** One per line: `Year | milestone`. */
  about_timeline: string;
  // ---- Personal site (anyisrael.com) ----
  me_tagline: string;
  /** Big home-page headline; each sentence gets its own line, the last one in red. */
  me_headline: string;
  me_intro: string;
  /** Home hero button. */
  me_cta_label: string;
  me_cta_url: string;
  /** One per line: `Title | description` — the "What I do" pillars. */
  me_pillars: string;
  /** One per line: `Title | description`. */
  me_values: string;
  /** One per line: `Number | label`. */
  me_stats: string;
  me_quote: string;
  me_location: string;
  me_hero_photo: string | null;
  /** Extra home hero photos — the hero crossfades between all that are set. */
  me_hero_photo_2: string | null;
  me_hero_photo_3: string | null;
  me_about_photo: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  youtube_url: string | null;
  facebook_url: string | null;
  // ---- Search engines ----
  /** Google Search Console HTML-tag verification code (content="…" value only). */
  google_site_verification: string | null;
  /** Bing Webmaster Tools msvalidate.01 code. */
  bing_site_verification: string | null;
  // ---- Link in bio (/links) ----
  links_bio: string;
  links_newsletter_title: string;
  links_newsletter_text: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  author_role: string | null;
  author_company: string | null;
  quote: string;
  avatar_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface ClientBrief {
  id: string;
  token: string;
  client_name: string;
  client_email: string | null;
  client_phone: string | null;
  note: string | null;
  status: BriefStatus;
  answers: BriefAnswers | null;
  submitted_at: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export type EnrolmentStatus = 'pending' | 'paid' | 'cancelled';

export interface Enrolment {
  id: string;
  course_id: string | null;
  course_title: string;
  amount_naira: number;
  full_name: string;
  phone: string;
  email: string | null;
  status: EnrolmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SpeakingEvent {
  id: string;
  title: string;
  event_name: string | null;
  event_date: string | null;
  location: string | null;
  description: string | null;
  image_url: string | null;
  registration_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface CoachingOffer {
  id: string;
  title: string;
  description: string | null;
  offer_type: string;
  price: string | null;
  duration: string | null;
  image_url: string | null;
  booking_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface Resource {
  id: string;
  title: string;
  description: string | null;
  category: string;
  is_free: boolean;
  price: string | null;
  image_url: string | null;
  file_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface TrustedBrand {
  id: string;
  name: string;
  logo_url: string | null;
  website_url: string | null;
  published: boolean;
  sort_order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export type LinkKind =
  | 'link'
  | 'banner'
  | 'product'
  | 'freebie'
  | 'book'
  | 'course'
  | 'coaching'
  | 'post'
  | 'resource'
  | 'library'
  | 'signup';

/** How a card looks on /links (several kinds share a look). */
export type LinkDisplay = 'button' | 'banner' | 'product' | 'freebie' | 'signup' | 'library';

/**
 * A link-in-bio card ready to show: catalog cards (book, course…) are already
 * filled in from the item they point at. Never carries the destination URL —
 * clicks go through /go/[id] and downloads through /api/subscribe.
 */
export interface LinkItem {
  id: string;
  kind: LinkKind;
  display: LinkDisplay;
  title: string;
  description: string | null;
  image_url: string | null;
  price: string | null;
  button_label: string | null;
  /** Small label above the title, e.g. "Book", "Course", "Free". */
  badge: string | null;
  /** For kind 'resource': the free resource's slug (email gate → signed download). */
  resource: string | null;
  /** For kind 'library': a few resource covers to show on the card. */
  images?: string[];
}

export interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  source: string;
  freebie_id: string | null;
  created_at: string;
}

export type PostMode = 'original' | 'linkout' | 'republish';

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  body_html: string;
  topic: string;
  mode: PostMode;
  original_url: string | null;
  outlet: string | null;
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string;
  cover_url: string | null;
  price_text: string | null;
  price_amount: number | null;
  currency: string;
  buy_url: string;
  format: string | null;
  pages: number | null;
  tagline: string | null;
  /** Paragraphs, one per line. */
  description: string | null;
  /** One per line. */
  audience: string | null;
  /** One per line: Title | description */
  outcomes: string | null;
  /** One per line; "# " starts a part heading. */
  contents: string | null;
  quote: string | null;
  published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}
