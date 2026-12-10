-- ============================================================
-- Books (anyisrael.com/books). Each book gets a sales page; "Buy"
-- opens its store link (Selar). Seeds "Are You the Problem?".
-- Safe to re-run: the seed never overwrites edits made in Admin → Books.
-- ============================================================

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  author text not null default 'Aniekan Israel',
  cover_url text,
  price_text text,                 -- shown on the page, e.g. "₦5,000"
  price_amount numeric,            -- for Google's product info (5000)
  currency text not null default 'NGN',
  buy_url text not null,           -- Selar / Amazon / any store
  format text,                     -- "eBook (PDF)", "Paperback"…
  pages int,
  tagline text,
  description text,                -- paragraphs, one per line
  audience text,                   -- one per line
  outcomes text,                   -- one per line: Title | description
  contents text,                   -- one per line; "# " = part heading
  quote text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists books_touch on public.books;
create trigger books_touch before update on public.books
  for each row execute function public.touch_updated_at();

alter table public.books enable row level security;
drop policy if exists books_public_read on public.books;
create policy books_public_read on public.books for select using (published = true or public.is_admin());
drop policy if exists books_admin_write on public.books;
create policy books_admin_write on public.books for all using (public.is_admin()) with check (public.is_admin());

insert into public.books (slug, title, subtitle, author, cover_url, price_text, price_amount, currency, buy_url, format, pages, tagline, description, audience, outcomes, contents, quote, published, sort_order)
values
  ('are-you-the-problem', 'Are You the Problem?', 'How to Master Your Mind & Multiply Your Results', 'Aniekan Israel', '/books/are-you-the-problem.webp', '₦5,000', 5000, 'NGN', 'https://selar.com/2777z79776', 'eBook (PDF)', 83, 'The mindset manual for anyone who feels behind and cannot explain why. Not hype — a rewiring of how you think about your abilities, your time, your path and your capacity to keep going.', 'What separates a person who works hard and stays broke from a person who works hard and wins? It is not talent, luck, connections, the city you were born in or the family name you carry. It is mindset — how you think about your abilities, your time, your path, and your capacity to keep going when the evidence is against you.
Are You the Problem? is a structured dismantling and rebuilding of the mental architecture you have been living inside — some of it installed by people who meant well but passed down their own limitations. Eleven chapters, each building on the last, with reflection questions, action steps and seven worksheets you will come back to for years.
It is not a get-rich-quick manual, and it is not motivation designed to hype you up for forty-eight hours before fading into silence. It is written by someone a few steps ahead, showing you the map as it unfolds.', 'You feel behind — and you cannot explain why.
You have more potential than results, and you know it.
You scroll through other people’s wins and wonder what you are doing wrong.
You are sitting on ideas you have not executed yet.
You keep starting and stopping.
You have not yet learned to trust your own mind enough to move.', 'Clear your mental soil | Find, challenge and replace the limiting beliefs that kill good ideas before they can grow — a six-step Mind Prep process.
Stop waiting to “find” your purpose | Why purpose is built, not found — and the four-step experiment that turns action into clarity.
Win the marshmallow test | Train delayed gratification with small victories and systems, so your future can finally compete with your present.
Protect your T.E.A. | Audit and invest the three currencies you bleed every day — Time, Energy and Attention.
Build cognitive endurance | Train your mind like a muscle for deep work, long projects and visions that take years.
Think about your thinking | Seven metacognition strategies to observe your thoughts instead of being swept away by them.
Generate ideas that make money | The Question Storm, 10 Problems + 10 Solutions and four filters that separate good ideas from expensive ones.
Know your wiring | Discover whether you are a Technical, Analytical, Creative or Communicator mind — and the combination that unlocks income.
Use leverage, not just effort | Five types of leverage that multiply each hour of work: skill, platform, time, network and money.
Thrive in the in-between | Liminal intelligence — how to keep building while the evidence has not arrived yet.
Add the word “yet” | Turn fixed beliefs into waypoints with seven growth-mindset strategies.', 'Introduction
# Part One — Foundation
Chapter 1 — Mind Prep: Getting Your Mental House in Order
Chapter 2 — Finding Purpose: Why You’re Asking the Wrong Question
Chapter 3 — Delayed Gratification: The Marshmallow Test That Predicts Your Future
# Part Two — Resource Management
Chapter 4 — T.E.A.: The Three Currencies You’re Bleeding Every Day
Chapter 5 — Cognitive Endurance: Training Your Mind Like a Muscle
# Part Three — Mental Operating System
Chapter 6 — Metacognition: Thinking About Your Thinking
Chapter 7 — Ideation: How to Generate Ideas That Actually Make Money
# Part Four — Execution & Strategy
Chapter 8 — Cognitive Diversity: Understanding Your Brain’s Wiring
Chapter 9 — Leverage: Why Hard Work Alone Will Keep You Broke
# Part Five — Long-Term Sustainability
Chapter 10 — Liminal Intelligence: Thriving in the In-Between
Chapter 11 — Growth Mindset: You Can Be More
# Worksheets & Practical Tools
The Mind Prep Audit · The Purpose Experiment (90 Days) · The T.E.A. Tracker · The Cognitive Endurance Training Log · The Idea Generation & Filtering System · The Ikigai Finder · The Growth Mindset Rewiring', 'You were never the problem. The strategy was not built yet.', true, 0)
on conflict (slug) do nothing;
