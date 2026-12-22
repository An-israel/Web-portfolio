-- ============================================================
-- Books: correct the price of Are You the Problem? (₦2,999, as on
-- Selar) and add the second book, The Speed Advantage (₦2,000).
-- Safe to re-run.
-- ============================================================

update public.books set price_text = '₦2,999', price_amount = 2999
where slug = 'are-you-the-problem';

insert into public.books (slug, title, subtitle, author, cover_url, price_text, price_amount, currency, buy_url, format, pages, tagline, description, audience, outcomes, contents, quote, published, sort_order)
values ('the-speed-advantage',
  'The Speed Advantage',
  'How to Use AI to Deliver Your Skill or Service Faster, Better, and for Real Money',
  'Aniekan Israel',
  '/books/the-speed-advantage.webp',
  '₦2,000',
  2000,
  'NGN',
  'https://design.selar.com',
  'eBook (PDF)',
  24,
  'A practical, step-by-step system for using AI to deliver any skill or service faster and better, and get paid for it, starting this week.',
  'This is not a book about the future of AI. It is a book about what you can do with AI this week to get paid. When you see a prompt, you can copy it. When you see a script, you can send it. When you see a step, you can take it today and watch what happens.
Strip away the noise and here is what AI does for someone with a skill or a business: it collapses the time between an idea and a finished, professional result. For your whole life, speed and quality were a trade-off. AI is the first tool that lets one person be both.
There is no promise of a specific amount of money by a specific date, because nobody honest can make one. What the book promises is this: each recommendation, if you actually do it, produces a result you can see. A faster delivery. A sharper piece of work. A reply from a prospect. Small proofs, stacked, become a business.',
  'You have a skill or a business and want to deliver faster without dropping quality.
You have tried AI tools and got generic, unusable results.
You are a designer, writer, video editor, photographer, tailor, baker, tutor, salon owner or a student with a side hustle.
You want clients and income, not just knowledge about AI.
You want a plan you can start today with the phone in your hand.',
  'Build a delivery engine | Run the Brief, Draft, Sharpen, Ship loop on any piece of work and finish in an afternoon what used to take a day.
Get client-ready work from AI | The setup message and prompt patterns that turn generic answers into work a paying client would accept.
Learn a skill in weeks, not years | Use AI as a patient tutor to learn or sharpen a skill faster.
Turn your work into proof | Create visible evidence that makes people trust you before you ever speak to them.
Get clients without being pushy | A simple way to put your work in front of people who pay, with exact scripts.
Charge what the speed is worth | Price for the value you deliver, not the hours it now takes.
Turn one client into many | Grow from a single job to repeat work and referrals.
Start with a 30-day plan | A day-by-day plan for your first month, plus the traps that stop most people.',
  'Before You Begin
The Only Thing AI Actually Changes
Your Two Tools (That’s All You Need to Start)
The Delivery Engine: Do Your Actual Work in a Fraction of the Time
Learn or Sharpen a Skill in Weeks, Not Years
The Prompt Patterns That Do the Heavy Lifting
Turn Your Work into Proof People Can See
Getting Clients
Pricing: Charge What the Speed Is Worth
One Client Becomes Many
The Traps That Stop People (Read Twice)
Your First 30 Days: A Day-by-Day Start
One More Thing: When You’re Ready for Clients',
  'You could be fast or you could be good. AI is the first tool that lets one person be both.',
  true,
  1)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  author = excluded.author,
  cover_url = excluded.cover_url,
  price_text = excluded.price_text,
  price_amount = excluded.price_amount,
  currency = excluded.currency,
  buy_url = excluded.buy_url,
  format = excluded.format,
  pages = excluded.pages,
  tagline = excluded.tagline,
  description = excluded.description,
  audience = excluded.audience,
  outcomes = excluded.outcomes,
  contents = excluded.contents,
  quote = excluded.quote,
  published = excluded.published,
  sort_order = excluded.sort_order;
