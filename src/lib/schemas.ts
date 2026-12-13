import { z } from 'zod';

// ---------- Hire inquiry (public → /api/inquiry) ----------
export const inquiryApiSchema = z.object({
  full_name: z.string().min(1, 'Name is required').max(120),
  email: z.string().email('A valid email is required').max(200),
  company: z.string().max(200).nullish(),
  role_at_company: z.string().max(200).nullish(),
  project_type: z.string().min(1).max(60),
  budget_range: z.string().max(60).nullish(),
  timeline: z.string().max(60).nullish(),
  description: z.string().min(30, 'Tell me a bit more').max(5000),
  how_found: z.string().max(60).nullish(),
  // anti-spam
  website: z.string().max(0).optional(), // honeypot — must be empty
  elapsed_ms: z.number().optional(),
});

export type InquiryApiData = z.infer<typeof inquiryApiSchema>;

// ---------- Admin: project ----------
export const projectSchema = z.object({
  title: z.string().min(2, 'Title is required').max(200),
  slug: z
    .string()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
  category: z.enum(['Client Website', 'AI Product', 'SaaS', 'Platform']),
  one_liner: z.string().max(300).optional().or(z.literal('')),
  problem: z.string().optional().or(z.literal('')),
  architecture: z.string().optional().or(z.literal('')),
  build_notes: z.string().optional().or(z.literal('')),
  outcome: z.string().optional().or(z.literal('')),
  stack: z.array(z.string()).default([]),
  role: z.string().max(120).default('Founder & Sole Engineer'),
  year: z.string().max(10).optional().or(z.literal('')),
  status: z.enum(['Live', 'In Development', 'Archived']).default('Live'),
  live_url: z.string().url().optional().or(z.literal('')),
  github_url: z.string().url().optional().or(z.literal('')),
  cover_image_url: z.string().url().optional().or(z.literal('')),
  featured: z.boolean().default(false),
  sort_order: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export type ProjectFormData = z.infer<typeof projectSchema>;

// ---------- Admin: testimonial ----------
export const testimonialSchema = z.object({
  author_name: z.string().min(1, 'Author name is required').max(120),
  author_role: z.string().max(150).optional().or(z.literal('')),
  author_company: z.string().max(150).optional().or(z.literal('')),
  quote: z.string().min(10, 'Quote is too short').max(1000),
  avatar_url: z.string().url().optional().or(z.literal('')),
  published: z.boolean().default(false),
  sort_order: z.number().int().min(0).default(0),
});

export type TestimonialFormData = z.infer<typeof testimonialSchema>;

// ---------- Coaching enrolment (public → /api/enrol) ----------
export const enrolApiSchema = z.object({
  course_id: z.string().uuid(),
  full_name: z.string().trim().min(2, 'Enter your full name').max(120),
  phone: z.string().trim().min(7, 'Enter your WhatsApp number').max(40),
  email: z.string().trim().email('Enter a valid email').max(200).optional().or(z.literal('')),
  website: z.string().max(0).optional(), // honeypot — must be empty
});

// ---------- Contact form (public → /api/contact) ----------
export const contactApiSchema = z.object({
  name: z.string().trim().min(2, 'Tell me your name').max(120),
  email: z.string().trim().email('Enter a valid email').max(200),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  topic: z.string().trim().max(60).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Tell me a little more (10+ characters)').max(5000),
  website: z.string().max(0).optional(), // honeypot — must be empty
  elapsed_ms: z.number().optional(),
});
export type ContactApiData = z.infer<typeof contactApiSchema>;

export const subscribeApiSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(200),
  name: z.string().trim().max(120).optional().or(z.literal('')),
  freebie_id: z.string().uuid().optional(),
  /** The /links card the sign-up came from (resource / signup cards), for its click count. */
  link_id: z.string().uuid().optional(),
  /** Slug of one of the 100 free resources (src/lib/free-resources.ts). */
  resource: z.string().regex(/^[a-z0-9-]{1,120}$/).optional(),
  website: z.string().max(0).optional(), // honeypot — must be empty
  elapsed_ms: z.number().optional(),
});
export type SubscribeApiData = z.infer<typeof subscribeApiSchema>;

/** A visitor's comment on a blog post (/api/blog/[slug]/comment). */
export const commentApiSchema = z.object({
  name: z.string().trim().min(2, 'Tell me your name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(200),
  body: z.string().trim().min(2, 'Write a comment first').max(3000, 'Keep it under 3,000 characters'),
  website: z.string().max(0).optional(), // honeypot — must be empty
  elapsed_ms: z.number().optional(),
});
export type CommentApiData = z.infer<typeof commentApiSchema>;

/** An anonymous browser id for likes — random, stored in the visitor's localStorage. */
export const visitorIdSchema = z.string().regex(/^[A-Za-z0-9-]{8,64}$/);
