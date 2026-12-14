import type { LinkKind } from './index';
// Hand-authored to match supabase/migrations/0001_portfolio_schema.sql.
// Keeps the typed Supabase clients honest across the app.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  one_liner: string | null;
  problem: string | null;
  architecture: string | null;
  build_notes: string | null;
  outcome: string | null;
  stack: string[];
  role: string;
  year: string | null;
  status: string;
  live_url: string | null;
  github_url: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  featured: boolean;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

type InquiryRow = {
  id: string;
  full_name: string;
  email: string;
  company: string | null;
  role_at_company: string | null;
  project_type: string;
  budget_range: string | null;
  timeline: string | null;
  description: string;
  how_found: string | null;
  attachments: string[];
  status: string;
  priority: string;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

type TestimonialRow = {
  id: string;
  author_name: string;
  author_role: string | null;
  author_company: string | null;
  quote: string;
  avatar_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
};

type SiteSettingRow = {
  key: string;
  value: Json;
  updated_at: string;
};

type PageViewRow = {
  id: string;
  path: string;
  referrer: string | null;
  created_at: string;
};

type ProfileRow = {
  id: string;
  email: string | null;
  is_admin: boolean;
  created_at: string;
};

type CourseRow = {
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
  created_at: string;
  updated_at: string;
};

type DesignRow = {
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
  created_at: string;
  updated_at: string;
};

type ClientBriefRow = {
  id: string;
  token: string;
  client_name: string;
  client_email: string | null;
  client_phone: string | null;
  note: string | null;
  status: string;
  answers: Json | null;
  submitted_at: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

type EnrolmentRow = {
  id: string;
  course_id: string | null;
  course_title: string;
  amount_naira: number;
  full_name: string;
  phone: string;
  email: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type SpeakingEventRow = {
  id: string; title: string; event_name: string | null; event_date: string | null; location: string | null;
  description: string | null; image_url: string | null; registration_url: string | null;
  published: boolean; sort_order: number; created_at: string; updated_at: string;
};
type CoachingOfferRow = {
  id: string; title: string; description: string | null; offer_type: string; price: string | null;
  duration: string | null; image_url: string | null; booking_url: string | null;
  published: boolean; sort_order: number; created_at: string; updated_at: string;
};
type ResourceRow = {
  id: string; title: string; description: string | null; category: string; is_free: boolean; price: string | null;
  image_url: string | null; file_url: string | null; published: boolean; sort_order: number; created_at: string; updated_at: string;
};
type TrustedBrandRow = {
  id: string; name: string; logo_url: string | null; website_url: string | null; published: boolean; sort_order: number; created_at: string;
};
type ContactMessageRow = {
  id: string; name: string; email: string; phone: string | null; topic: string | null; message: string; is_read: boolean; created_at: string;
};
type LinkItemRow = {
  id: string; kind: LinkKind; title: string | null; description: string | null; url: string | null;
  image_url: string | null; price: string | null; button_label: string | null; clicks: number; published: boolean;
  ref: string | null; starts_at: string | null; ends_at: string | null;
  sort_order: number; created_at: string; updated_at: string;
};
type SubscriberRow = {
  id: string; email: string; name: string | null; source: string; freebie_id: string | null; created_at: string;
};
type PostLikeRow = { post_id: string; visitor: string; created_at: string };
type PostCommentRow = {
  id: string; post_id: string; parent_id: string | null; name: string; email: string | null; body: string;
  is_admin: boolean; status: 'approved' | 'pending' | 'hidden'; created_at: string;
};
type ClickEventRow = { id: string; kind: string; ref: string; label: string | null; created_at: string };
type ResourceDownloadRow = {
  id: string; email: string; name: string | null; resource_slug: string; resource_title: string; created_at: string;
};
type PostRow = {
  id: string; slug: string; title: string; excerpt: string | null; cover_url: string | null; body_html: string; topic: string;
  mode: 'original' | 'linkout' | 'republish'; original_url: string | null; outlet: string | null; seo_title: string | null;
  seo_description: string | null; published: boolean; published_at: string; created_at: string; updated_at: string;
};
type BookRow = {
  id: string; slug: string; title: string; subtitle: string | null; author: string; cover_url: string | null;
  price_text: string | null; price_amount: number | null; currency: string; buy_url: string; format: string | null;
  pages: number | null; tagline: string | null; description: string | null; audience: string | null; outcomes: string | null;
  contents: string | null; quote: string | null; published: boolean; sort_order: number; created_at: string; updated_at: string;
};

type WithDefaults<T, Optional extends keyof T> = Omit<T, Optional> &
  Partial<Pick<T, Optional>>;

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: ProjectRow;
        Insert: WithDefaults<
          ProjectRow,
          | 'id'
          | 'one_liner'
          | 'problem'
          | 'architecture'
          | 'build_notes'
          | 'outcome'
          | 'stack'
          | 'role'
          | 'year'
          | 'status'
          | 'live_url'
          | 'github_url'
          | 'cover_image_url'
          | 'gallery_urls'
          | 'featured'
          | 'sort_order'
          | 'published'
          | 'created_at'
          | 'updated_at'
        >;
        Update: Partial<ProjectRow>;
        Relationships: [];
      };
      inquiries: {
        Row: InquiryRow;
        Insert: WithDefaults<
          InquiryRow,
          | 'id'
          | 'company'
          | 'role_at_company'
          | 'budget_range'
          | 'timeline'
          | 'how_found'
          | 'attachments'
          | 'status'
          | 'priority'
          | 'internal_notes'
          | 'created_at'
          | 'updated_at'
        >;
        Update: Partial<InquiryRow>;
        Relationships: [];
      };
      testimonials: {
        Row: TestimonialRow;
        Insert: WithDefaults<
          TestimonialRow,
          | 'id'
          | 'author_role'
          | 'author_company'
          | 'avatar_url'
          | 'published'
          | 'sort_order'
          | 'created_at'
        >;
        Update: Partial<TestimonialRow>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettingRow;
        Insert: WithDefaults<SiteSettingRow, 'updated_at'>;
        Update: Partial<SiteSettingRow>;
        Relationships: [];
      };
      page_views: {
        Row: PageViewRow;
        Insert: WithDefaults<PageViewRow, 'id' | 'referrer' | 'created_at'>;
        Update: Partial<PageViewRow>;
        Relationships: [];
      };
      profiles: {
        Row: ProfileRow;
        Insert: WithDefaults<ProfileRow, 'email' | 'is_admin' | 'created_at'>;
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      courses: {
        Row: CourseRow;
        Insert: WithDefaults<
          CourseRow,
          | 'id'
          | 'summary'
          | 'description'
          | 'curriculum'
          | 'price_naira'
          | 'duration'
          | 'level'
          | 'featured'
          | 'sort_order'
          | 'published'
          | 'created_at'
          | 'updated_at'
        >;
        Update: Partial<CourseRow>;
        Relationships: [];
      };
      designs: {
        Row: DesignRow;
        Insert: WithDefaults<
          DesignRow,
          | 'id'
          | 'category'
          | 'summary'
          | 'story'
          | 'dimensions'
          | 'tools'
          | 'client'
          | 'year'
          | 'cover_image_url'
          | 'gallery_urls'
          | 'featured'
          | 'sort_order'
          | 'published'
          | 'created_at'
          | 'updated_at'
        >;
        Update: Partial<DesignRow>;
        Relationships: [];
      };
      client_briefs: {
        Row: ClientBriefRow;
        Insert: WithDefaults<
          ClientBriefRow,
          | 'id'
          | 'token'
          | 'client_email'
          | 'client_phone'
          | 'note'
          | 'status'
          | 'answers'
          | 'submitted_at'
          | 'internal_notes'
          | 'created_at'
          | 'updated_at'
        >;
        Update: Partial<ClientBriefRow>;
        Relationships: [];
      };
      enrolments: {
        Row: EnrolmentRow;
        Insert: WithDefaults<
          EnrolmentRow,
          'id' | 'course_id' | 'amount_naira' | 'email' | 'status' | 'notes' | 'created_at' | 'updated_at'
        >;
        Update: Partial<EnrolmentRow>;
        Relationships: [];
      };
      speaking_events: {
        Row: SpeakingEventRow;
        Insert: WithDefaults<SpeakingEventRow, 'id' | 'event_name' | 'event_date' | 'location' | 'description' | 'image_url' | 'registration_url' | 'published' | 'sort_order' | 'created_at' | 'updated_at'>;
        Update: Partial<SpeakingEventRow>;
        Relationships: [];
      };
      coaching_offers: {
        Row: CoachingOfferRow;
        Insert: WithDefaults<CoachingOfferRow, 'id' | 'description' | 'offer_type' | 'price' | 'duration' | 'image_url' | 'booking_url' | 'published' | 'sort_order' | 'created_at' | 'updated_at'>;
        Update: Partial<CoachingOfferRow>;
        Relationships: [];
      };
      resources: {
        Row: ResourceRow;
        Insert: WithDefaults<ResourceRow, 'id' | 'description' | 'category' | 'is_free' | 'price' | 'image_url' | 'file_url' | 'published' | 'sort_order' | 'created_at' | 'updated_at'>;
        Update: Partial<ResourceRow>;
        Relationships: [];
      };
      trusted_brands: {
        Row: TrustedBrandRow;
        Insert: WithDefaults<TrustedBrandRow, 'id' | 'logo_url' | 'website_url' | 'published' | 'sort_order' | 'created_at'>;
        Update: Partial<TrustedBrandRow>;
        Relationships: [];
      };
      contact_messages: {
        Row: ContactMessageRow;
        Insert: WithDefaults<ContactMessageRow, 'id' | 'phone' | 'topic' | 'is_read' | 'created_at'>;
        Update: Partial<ContactMessageRow>;
        Relationships: [];
      };
      link_items: {
        Row: LinkItemRow;
        Insert: WithDefaults<
          LinkItemRow,
          'id' | 'kind' | 'title' | 'description' | 'url' | 'image_url' | 'price' | 'button_label' | 'clicks' | 'published' | 'ref' | 'starts_at' | 'ends_at' | 'sort_order' | 'created_at' | 'updated_at'
        >;
        Update: Partial<LinkItemRow>;
        Relationships: [];
      };
      books: {
        Row: BookRow;
        Insert: Partial<BookRow> & Pick<BookRow, 'slug' | 'title' | 'buy_url'>;
        Update: Partial<BookRow>;
        Relationships: [];
      };
      posts: {
        Row: PostRow;
        Insert: WithDefaults<
          PostRow,
          'id' | 'excerpt' | 'cover_url' | 'body_html' | 'topic' | 'mode' | 'original_url' | 'outlet' | 'seo_title' | 'seo_description' | 'published' | 'published_at' | 'created_at' | 'updated_at'
        >;
        Update: Partial<PostRow>;
        Relationships: [];
      };
      post_likes: {
        Row: PostLikeRow;
        Insert: WithDefaults<PostLikeRow, 'created_at'>;
        Update: Partial<PostLikeRow>;
        Relationships: [];
      };
      post_comments: {
        Row: PostCommentRow;
        Insert: WithDefaults<PostCommentRow, 'id' | 'parent_id' | 'email' | 'is_admin' | 'status' | 'created_at'>;
        Update: Partial<PostCommentRow>;
        Relationships: [];
      };
      click_events: {
        Row: ClickEventRow;
        Insert: WithDefaults<ClickEventRow, 'id' | 'label' | 'created_at'>;
        Update: Partial<ClickEventRow>;
        Relationships: [];
      };
      resource_downloads: {
        Row: ResourceDownloadRow;
        Insert: WithDefaults<ResourceDownloadRow, 'id' | 'name' | 'created_at'>;
        Update: Partial<ResourceDownloadRow>;
        Relationships: [];
      };
      subscribers: {
        Row: SubscriberRow;
        Insert: WithDefaults<SubscriberRow, 'id' | 'name' | 'source' | 'freebie_id' | 'created_at'>;
        Update: Partial<SubscriberRow>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      is_admin: {
        Args: Record<never, never>;
        Returns: boolean;
      };
      page_view_stats: {
        Args: { since: string };
        Returns: Json;
      };
      bump_link_click: {
        Args: { item: string };
        Returns: undefined;
      };
      admin_engagement_summary: {
        Args: Record<never, never>;
        Returns: Json;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
