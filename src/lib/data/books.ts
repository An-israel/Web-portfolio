import type { Book } from '@/types';

// ------------------------------------------------------------
// Built-in book data. Used until the `books` table exists (migration
// 0014) and as the seed for it; after that, Admin → Books is the source.
//
// Line formats (also used in Admin → Books):
//   audience  one per line
//   outcomes  one per line: Title | description
//   contents  one per line; a line starting with "# " is a part heading
// ------------------------------------------------------------

export const DEFAULT_BOOKS: Book[] = [
  {
    id: 'are-you-the-problem',
    slug: 'are-you-the-problem',
    title: 'Are You the Problem?',
    subtitle: 'How to Master Your Mind & Multiply Your Results',
    author: 'Aniekan Israel',
    cover_url: '/books/are-you-the-problem.webp',
    price_text: '₦2,999',
    price_amount: 2999,
    currency: 'NGN',
    buy_url: 'https://selar.com/2777z79776',
    format: 'eBook (PDF)',
    pages: 83,
    tagline:
      'The mindset manual for anyone who feels behind and cannot explain why. Not hype — a rewiring of how you think about your abilities, your time, your path and your capacity to keep going.',
    description: [
      'What separates a person who works hard and stays broke from a person who works hard and wins? It is not talent, luck, connections, the city you were born in or the family name you carry. It is mindset — how you think about your abilities, your time, your path, and your capacity to keep going when the evidence is against you.',
      'Are You the Problem? is a structured dismantling and rebuilding of the mental architecture you have been living inside — some of it installed by people who meant well but passed down their own limitations. Eleven chapters, each building on the last, with reflection questions, action steps and seven worksheets you will come back to for years.',
      'It is not a get-rich-quick manual, and it is not motivation designed to hype you up for forty-eight hours before fading into silence. It is written by someone a few steps ahead, showing you the map as it unfolds.',
    ].join('\n'),
    audience: [
      'You feel behind — and you cannot explain why.',
      'You have more potential than results, and you know it.',
      'You scroll through other people’s wins and wonder what you are doing wrong.',
      'You are sitting on ideas you have not executed yet.',
      'You keep starting and stopping.',
      'You have not yet learned to trust your own mind enough to move.',
    ].join('\n'),
    outcomes: [
      'Clear your mental soil | Find, challenge and replace the limiting beliefs that kill good ideas before they can grow — a six-step Mind Prep process.',
      'Stop waiting to “find” your purpose | Why purpose is built, not found — and the four-step experiment that turns action into clarity.',
      'Win the marshmallow test | Train delayed gratification with small victories and systems, so your future can finally compete with your present.',
      'Protect your T.E.A. | Audit and invest the three currencies you bleed every day — Time, Energy and Attention.',
      'Build cognitive endurance | Train your mind like a muscle for deep work, long projects and visions that take years.',
      'Think about your thinking | Seven metacognition strategies to observe your thoughts instead of being swept away by them.',
      'Generate ideas that make money | The Question Storm, 10 Problems + 10 Solutions and four filters that separate good ideas from expensive ones.',
      'Know your wiring | Discover whether you are a Technical, Analytical, Creative or Communicator mind — and the combination that unlocks income.',
      'Use leverage, not just effort | Five types of leverage that multiply each hour of work: skill, platform, time, network and money.',
      'Thrive in the in-between | Liminal intelligence — how to keep building while the evidence has not arrived yet.',
      'Add the word “yet” | Turn fixed beliefs into waypoints with seven growth-mindset strategies.',
    ].join('\n'),
    contents: [
      'Introduction',
      '# Part One — Foundation',
      'Chapter 1 — Mind Prep: Getting Your Mental House in Order',
      'Chapter 2 — Finding Purpose: Why You’re Asking the Wrong Question',
      'Chapter 3 — Delayed Gratification: The Marshmallow Test That Predicts Your Future',
      '# Part Two — Resource Management',
      'Chapter 4 — T.E.A.: The Three Currencies You’re Bleeding Every Day',
      'Chapter 5 — Cognitive Endurance: Training Your Mind Like a Muscle',
      '# Part Three — Mental Operating System',
      'Chapter 6 — Metacognition: Thinking About Your Thinking',
      'Chapter 7 — Ideation: How to Generate Ideas That Actually Make Money',
      '# Part Four — Execution & Strategy',
      'Chapter 8 — Cognitive Diversity: Understanding Your Brain’s Wiring',
      'Chapter 9 — Leverage: Why Hard Work Alone Will Keep You Broke',
      '# Part Five — Long-Term Sustainability',
      'Chapter 10 — Liminal Intelligence: Thriving in the In-Between',
      'Chapter 11 — Growth Mindset: You Can Be More',
      '# Worksheets & Practical Tools',
      'The Mind Prep Audit · The Purpose Experiment (90 Days) · The T.E.A. Tracker · The Cognitive Endurance Training Log · The Idea Generation & Filtering System · The Ikigai Finder · The Growth Mindset Rewiring',
    ].join('\n'),
    quote: 'You were never the problem. The strategy was not built yet.',
    published: true,
    sort_order: 0,
  },
  {
    id: "the-speed-advantage",
    slug: "the-speed-advantage",
    title: "The Speed Advantage",
    subtitle: "How to Use AI to Deliver Your Skill or Service Faster, Better, and for Real Money",
    author: "Aniekan Israel",
    cover_url: "/books/the-speed-advantage.webp",
    price_text: "₦2,000",
    price_amount: 2000,
    currency: "NGN",
    buy_url: "https://design.selar.com/985ejr8r81",
    format: "eBook (PDF)",
    pages: 24,
    tagline: "A practical, step-by-step system for using AI to deliver any skill or service faster and better, and get paid for it, starting this week.",
    description: "This is not a book about the future of AI. It is a book about what you can do with AI this week to get paid. When you see a prompt, you can copy it. When you see a script, you can send it. When you see a step, you can take it today and watch what happens.\nStrip away the noise and here is what AI does for someone with a skill or a business: it collapses the time between an idea and a finished, professional result. For your whole life, speed and quality were a trade-off. AI is the first tool that lets one person be both.\nThere is no promise of a specific amount of money by a specific date, because nobody honest can make one. What the book promises is this: each recommendation, if you actually do it, produces a result you can see. A faster delivery. A sharper piece of work. A reply from a prospect. Small proofs, stacked, become a business.",
    audience: "You have a skill or a business and want to deliver faster without dropping quality.\nYou have tried AI tools and got generic, unusable results.\nYou are a designer, writer, video editor, photographer, tailor, baker, tutor, salon owner or a student with a side hustle.\nYou want clients and income, not just knowledge about AI.\nYou want a plan you can start today with the phone in your hand.",
    outcomes: "Build a delivery engine | Run the Brief, Draft, Sharpen, Ship loop on any piece of work and finish in an afternoon what used to take a day.\nGet client-ready work from AI | The setup message and prompt patterns that turn generic answers into work a paying client would accept.\nLearn a skill in weeks, not years | Use AI as a patient tutor to learn or sharpen a skill faster.\nTurn your work into proof | Create visible evidence that makes people trust you before you ever speak to them.\nGet clients without being pushy | A simple way to put your work in front of people who pay, with exact scripts.\nCharge what the speed is worth | Price for the value you deliver, not the hours it now takes.\nTurn one client into many | Grow from a single job to repeat work and referrals.\nStart with a 30-day plan | A day-by-day plan for your first month, plus the traps that stop most people.",
    contents: "Before You Begin\nThe Only Thing AI Actually Changes\nYour Two Tools (That’s All You Need to Start)\nThe Delivery Engine: Do Your Actual Work in a Fraction of the Time\nLearn or Sharpen a Skill in Weeks, Not Years\nThe Prompt Patterns That Do the Heavy Lifting\nTurn Your Work into Proof People Can See\nGetting Clients\nPricing: Charge What the Speed Is Worth\nOne Client Becomes Many\nThe Traps That Stop People (Read Twice)\nYour First 30 Days: A Day-by-Day Start\nOne More Thing: When You’re Ready for Clients",
    quote: "You could be fast or you could be good. AI is the first tool that lets one person be both.",
    published: true,
    sort_order: 1,
  },
];

/** "Title | description" lines → pairs; plain lines → [line, ''] */
export const splitPairs = (s: string | null) =>
  (s ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, ...b] = l.split('|');
      return [a.trim(), b.join('|').trim()] as [string, string];
    });

export const splitLines = (s: string | null) =>
  (s ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
