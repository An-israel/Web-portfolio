// Generated from the PDFs' own text (intro paragraph, section headings, counts).
// Server-only: used by /resources/[slug] pages, the sitemap and llms.txt.
export interface FreeResourceDetails {
  intro: string;
  outline: string[];
  prompts: number;
  steps: number;
  pages: number;
  kb: number;
  /** What the PDF is; defaults to a prompt pack (if it has prompts) or a guide. */
  kind?: 'excerpt';
  /** For a book excerpt: the book's slug, linked as "get the full book". */
  book?: string;
  /** Hand-written search description, used instead of one built from the intro. */
  seo?: string;
}

export const FREE_RESOURCE_DETAILS: Record<string, FreeResourceDetails> = {
  "30-prompt-ai-content-system": {
    intro:
      "Stop staring at a blank screen. These 30 prompts do the heavy lifting — captions, threads, hooks, CTAs — so you spend your time publishing, not thinking of what to say.",
    outline: [
      "SECTION 1: CAPTION PROMPTS (1–8)",
      "SECTION 2: THREAD PROMPTS (9–14)",
      "SECTION 3: HOOK PROMPTS (15–20)",
      "SECTION 4: CTA PROMPTS (21–25)",
      "SECTION 5: BONUS PROMPTS (26–30)",
    ],
    prompts: 30,
    steps: 0,
    pages: 7,
    kb: 259,
  },
  "ai-brand-voice-builder": {
    intro:
      "Your content should sound like you — not like a robot, not like a generic creator, and not like everyone else in your niche. This prompt trains any AI model to capture your exact tone, vocabulary, rhythm, and energy so everything it writes sounds like it came from you.",
    outline: [
      "WHY THIS MATTERS",
      "THE MASTER BRAND VOICE PROMPT",
      "HOW TO FILL THIS IN — STEP BY STEP",
      "VOICE CONSISTENCY CHECKLIST",
      "QUICK VOICE RESET PROMPT",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 209,
  },
  "free-ai-tools-stack-2025": {
    intro:
      "You do not need to spend money to use powerful AI tools. This list covers 20 free AI tools across writing, design, video, audio, and research — with a clear explanation of what each one is best for and how to access the free tier.",
    outline: [
      "WRITING & CONTENT",
      "DESIGN & VISUALS",
      "VIDEO & AUDIO",
      "RESEARCH & PRODUCTIVITY",
      "AUTOMATION & WORKFLOWS",
    ],
    prompts: 0,
    steps: 0,
    pages: 5,
    kb: 207,
  },
  "ai-research-assistant-kit": {
    intro:
      "Research is the foundation of every great piece of content, product decision, and business move. These 5 prompts transform Claude into a dedicated research assistant — for content ideas, competitor analysis, audience insights, market deep-dives, and niche positioning.",
    outline: [
      "PROMPT 1 — CONTENT IDEA RESEARCH",
      "PROMPT 2 — COMPETITOR CONTENT ANALYSIS",
      "PROMPT 3 — AUDIENCE INSIGHT DEEP-DIVE",
      "PROMPT 4 — MARKET SIZING & OPPORTUNITY",
      "PROMPT 5 — NICHE VALIDATION RESEARCH",
    ],
    prompts: 5,
    steps: 0,
    pages: 3,
    kb: 174,
  },
  "ai-side-hustle-finder": {
    intro:
      "Most people looking for a side hustle start with the wrong question. They ask 'what can I do?' instead of 'what do I already have?' This prompt flips that. It starts with your actual skills and generates realistic, AI-powered income ideas you can start without a budget.",
    outline: [
      "THE SIDE HUSTLE FINDER PROMPT",
      "SAMPLE OUTPUT (WHAT TO EXPECT)",
      "REFINEMENT PROMPTS",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 200,
  },
  "freelancer-prompt-cheat-sheet": {
    intro:
      "Freelancing is not just about skill — it is about communication. How you propose, how you price, how you respond to difficult clients, and how you present your work determines whether you win projects and get paid well. These 15 prompts handle the business side so you can focus on the creative side.",
    outline: [
      "PROPOSALS",
      "CLIENT COMMUNICATION",
      "PRICING & NEGOTIATION",
      "PROJECT MANAGEMENT",
    ],
    prompts: 15,
    steps: 0,
    pages: 5,
    kb: 222,
  },
  "ai-cold-outreach-machine": {
    intro:
      "Cold outreach works when it is personal, specific, and leads with value. Most people fail at cold outreach because they send generic messages that feel like copy-paste blasts. This 3-prompt sequence changes that. It finds the angle, writes the message, and handles the follow-up — for any service you offer.",
    outline: [
      "HOW THE SEQUENCE WORKS",
      "PROMPT 1 — THE ANGLE FINDER",
      "PROMPT 2 — THE OPENING MESSAGE",
      "PROMPT 3 — THE FOLLOW-UP MESSAGE",
      "OUTREACH RULES THAT MAKE THIS WORK",
    ],
    prompts: 3,
    steps: 0,
    pages: 3,
    kb: 178,
  },
  "free-ai-image-tools-comparison": {
    intro:
      "AI image generation has exploded — but most guides compare tools for premium users. This guide is for creators who need powerful visuals on a zero or near-zero budget. Here is what each major free tool can actually do, what it cannot, and which one to use for what.",
    outline: [
      "TOOL 1 — IDEOGRAM (Best Free Option for Creators)",
      "TOOL 2 — ADOBE FIREFLY",
      "TOOL 3 — MICROSOFT DESIGNER / DALL-E (via Bing)",
      "TOOL 4 — LEONARDO.AI",
      "TOOL 5 — CANVA AI (Magic Media)",
      "QUICK COMPARISON TABLE",
      "RECOMMENDED PROMPT STRUCTURE FOR BEST RESULTS",
    ],
    prompts: 1,
    steps: 0,
    pages: 4,
    kb: 203,
  },
  "explain-like-im-building-prompt": {
    intro:
      "This is the most powerful single prompt in this resource bank. It takes any business idea — no matter how raw or half-formed — and returns a structured build plan, a realistic monetisation model, and the specific tools you need to execute. Use it before you start anything.",
    outline: [
      "THE MASTER BUILD PLAN PROMPT",
      "HOW TO USE THIS PROMPT",
      "FOLLOW-UP PROMPTS FOR GOING DEEPER",
    ],
    prompts: 4,
    steps: 5,
    pages: 3,
    kb: 197,
  },
  "ai-powered-weekly-planner": {
    intro:
      "Most planners fail because they are passive. You fill them in and forget them. This planner is different — it uses a Claude prompt to generate your actual task list from your weekly goals. You plan once, AI organises the rest. Print this doc and use the prompt weekly.",
    outline: [
      "HOW IT WORKS",
      "SECTION 1 — WEEKLY INPUTS (Fill This In Every Week)",
      "SECTION 2 — THE WEEKLY GENERATOR PROMPT",
      "SECTION 3 — THIS WEEK'S PLAN (Paste AI Output Here)",
      "SECTION 4 — END-OF-DAY DEBRIEF PROMPT",
      "SECTION 5 — WEEKLY REVIEW PROMPT (Every Sunday)",
    ],
    prompts: 3,
    steps: 5,
    pages: 3,
    kb: 208,
  },
  "thread-writer-prompt": {
    intro:
      "Threads are the highest-leverage content format on X. One great thread can bring hundreds of followers overnight. But most people either never write them or spend hours producing something mediocre. This prompt does the work in under 2 minutes.",
    outline: [
      "THE CORE THREAD WRITER PROMPT",
      "THREAD TYPES — CHOOSE YOUR FORMAT",
      "HOOK BOOSTER PROMPT",
      "THE THREAD CHECKLIST",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 195,
  },
  "ai-niche-validator": {
    intro:
      "Most people pick a niche based on what they like or what they see working for others. That is not enough. Before you commit months of content or money to a direction, run it through this validation prompt and get honest answers.",
    outline: [
      "THE NICHE VALIDATOR PROMPT",
      "WHAT TO DO WITH THE RESULTS",
      "NICHE REFINEMENT FOLLOW-UP PROMPTS",
    ],
    prompts: 3,
    steps: 0,
    pages: 3,
    kb: 183,
  },
  "automated-portfolio-review": {
    intro:
      "Your portfolio is your silent salesperson. It either wins the client while you are sleeping or loses them before they ever reach out. This prompt gives you a professional critique of your portfolio from the perspective of the client you are trying to attract — so you can fix the things that are costing you work.",
    outline: [
      "THE PORTFOLIO AUDIT PROMPT",
      "PORTFOLIO SECTIONS THAT WIN CLIENTS",
      "PORTFOLIO COPY IMPROVEMENT PROMPT",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 196,
  },
  "beginners-guide-prompt-engineering": {
    intro:
      "Most people use AI like a search engine — they type a question and accept whatever they get. Prompt engineering is the skill of giving AI instructions so good that it consistently produces output you can actually use. These 6 techniques are all you need to get there.",
    outline: [
      "TECHNIQUE 1 — ROLE ASSIGNMENT",
      "TECHNIQUE 2 — CONTEXT LOADING",
      "TECHNIQUE 3 — EXAMPLE-BASED PROMPTING",
      "TECHNIQUE 4 — OUTPUT FORMATTING",
      "TECHNIQUE 5 — CHAIN PROMPTING",
      "TECHNIQUE 6 — ITERATIVE REFINEMENT",
    ],
    prompts: 2,
    steps: 4,
    pages: 4,
    kb: 207,
  },
  "ai-reels-script-generator": {
    intro:
      "Short-form video scripts have a structure that either holds attention or loses it in the first 2 seconds. Most creators improvise and wonder why their content does not perform. This prompt generates a complete, structured script for any Reel, TikTok, or YouTube Short — every time.",
    outline: [
      "THE CORE SCRIPT GENERATOR PROMPT",
      "SCRIPT VARIATIONS FOR DIFFERENT FORMATS",
      "HOOK REWRITER PROMPT",
      "VIDEO PERFORMANCE CHECKLIST",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 197,
  },
  "free-ai-writing-tools": {
    intro:
      "You do not need a paid subscription to write faster and better with AI. These 10 tools are fully functional on their free tiers — no credit card required to start. Each one solves a specific writing problem that creators, freelancers, and founders face daily.",
    outline: [
      "1. CLAUDE.AI — Best for Long-Form and Brand Voice",
      "2. CHATGPT (FREE) — Best for Speed and Versatility",
      "3. PERPLEXITY AI — Best for Researched Writing",
      "4. HEMINGWAY EDITOR — Best for Clarity",
      "5. QUILLBOT (FREE TIER) — Best for Paraphrasing",
      "6. GRAMMARLY (FREE) — Best for Proofreading",
      "7. COPY.AI (FREE PLAN) — Best for Marketing Copy",
      "8. WRITESONIC (FREE TIER) — Best for SEO Content",
      "9. NOTION AI (FREE CREDITS) — Best for Note-Takers",
      "10. GOOGLE GEMINI — Best for Google Workspace Users",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 174,
  },
  "content-repurposing-bundle": {
    intro:
      "Creating content from scratch every day is unsustainable. The creators who win long-term are not producing more — they are repurposing smarter. One piece of original content should give you at least 5 others. This bundle shows you how.",
    outline: [
      "THE MASTER REPURPOSING PROMPT",
      "THE REPURPOSING CONTENT SYSTEM",
      "FORMAT-SPECIFIC REPURPOSING PROMPTS",
    ],
    prompts: 4,
    steps: 5,
    pages: 3,
    kb: 203,
  },
  "ai-proposal-writer": {
    intro:
      "The proposal is where most freelancers lose projects they should have won. Not because their work is bad — because the proposal does not communicate value, confidence, or clarity. This prompt fixes that. Paste your client brief and your rate — get a complete professional proposal.",
    outline: [
      "THE PROPOSAL GENERATOR PROMPT",
      "PROPOSAL STRUCTURE BREAKDOWN",
      "PRICING JUSTIFICATION PROMPT",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 202,
  },
  "free-ai-productivity-stack": {
    intro:
      "You do not need to spend money to build a professional content and business workflow. These 5 free tools, used together, cover everything: writing, scheduling, research, design, and distribution. This is the exact minimal stack for creators who are building with zero budget.",
    outline: [
      "THE 5-TOOL FREE STACK",
      "THE WEEKLY CONTENT WORKFLOW",
      "WHAT THIS STACK REPLACES",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 187,
  },
  "ai-bio-writer-prompt": {
    intro:
      "Your bio is often the first thing a potential follower, client, or collaborator reads. Most people write a bio once and forget about it. This prompt writes three versions of your bio — optimised for different contexts — in under 5 minutes. All you need is 5 bullet points about yourself.",
    outline: [
      "STEP 1 — FILL IN YOUR 5 BULLET POINTS",
      "THE BIO GENERATOR PROMPT",
      "BIO EXAMPLES — BEFORE AND AFTER",
      "BIO REFINEMENT PROMPTS",
    ],
    prompts: 3,
    steps: 5,
    pages: 3,
    kb: 199,
  },
  "ai-pricing-calculator": {
    intro:
      "Pricing is the skill most freelancers never develop. They charge what they think clients will accept instead of what their work is worth. This prompt analyses your service, your experience level, and your market to give you a concrete, defensible pricing structure.",
    outline: [
      "THE PRICING STRATEGY PROMPT",
      "SAMPLE OUTPUT — VIDEO EDITOR, NIGERIAN MARKET",
      "RATE INCREASE CONVERSATION PROMPT",
      "THE 3 PRICING RULES",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 192,
  },
  "notebooklm-starter-guide": {
    intro:
      "NotebookLM is one of the most underused free tools available in 2025. It lets you upload your own documents — PDFs, Google Docs, YouTube links, web pages — and then chat with them using AI. For creators, researchers, students, and builders, it is a personal knowledge engine that costs nothing.",
    outline: [
      "WHAT NOTEBOOKLM DOES",
      "HOW TO ACCESS IT",
      "7 USE CASES FOR CREATORS AND BUILDERS",
      "POWER QUERIES TO TRY",
    ],
    prompts: 0,
    steps: 5,
    pages: 3,
    kb: 190,
  },
  "african-market-research-prompt": {
    intro:
      "When you ask a standard AI for market research, you get Western defaults. US statistics. European consumer behaviour. Global generalisations that barely apply to Lagos, Nairobi, Accra, or Johannesburg.",
    outline: [
      "THE AFRICAN MARKET RESEARCH PROMPT",
      "FOLLOW-UP RESEARCH PROMPTS",
      "WHY AFRICAN-SPECIFIC RESEARCH MATTERS",
    ],
    prompts: 4,
    steps: 0,
    pages: 3,
    kb: 198,
  },
  "free-ai-graphic-design-tools": {
    intro:
      "You do not need Photoshop. You do not need an expensive computer. And you do not need years of design training. These 8 free tools give you everything you need to create professional graphics for social media, presentations, and brands — starting today.",
    outline: [
      "TOOL 1 — CANVA FREE",
      "TOOL 2 — IDEOGRAM.AI",
      "TOOL 3 — ADOBE EXPRESS (FREE TIER)",
      "TOOL 4 — REMOVE.BG",
      "TOOL 5 — FIGMA (FREE STARTER)",
      "TOOL 6 — ADOBE FIREFLY (FREE CREDITS)",
      "TOOL 7 — PHOTOPEA",
      "TOOL 8 — GOOGLE FONTS + FONT PAIR",
      "RECOMMENDED BEGINNER STACK",
      "YOUR FIRST WEEK CHALLENGE",
    ],
    prompts: 0,
    steps: 5,
    pages: 3,
    kb: 170,
  },
  "ai-logo-brief-prompt": {
    intro:
      "Before you can get a great logo from an AI image tool, you need a great brief. Most people type vague descriptions and get generic results. This prompt takes your plain-language brand description and generates a precise creative brief you can use in Midjourney, Ideogram, Leonardo, or any other AI image tool.",
    outline: [
      "STEP 1 — BRAND DESCRIPTION QUESTIONS",
      "THE LOGO BRIEF GENERATOR PROMPT",
      "SAMPLE OUTPUT FOR A YOUTH TECH BRAND",
      "LOGO REFINEMENT PROMPT",
      "LOGO DO'S AND DON'TS",
    ],
    prompts: 2,
    steps: 6,
    pages: 3,
    kb: 186,
  },
  "brand-colour-palette-guide": {
    intro:
      "Your colour palette is one of the most important decisions in your brand identity. The wrong colours communicate the wrong personality before anyone reads a word. These 5 free tools generate professional palettes and this guide shows you how to use them strategically, not just aesthetically.",
    outline: [
      "THE 5 FREE COLOUR PALETTE TOOLS",
      "HOW TO BUILD A BRAND COLOUR PALETTE",
      "COLOUR PSYCHOLOGY QUICK REFERENCE",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 182,
  },
  "ideogram-prompt-cheat-sheet": {
    intro:
      "Ideogram is the best free AI image tool for creators who need text in their graphics. These 15 prompts are ready to copy, paste, and customise — for social media graphics, quote cards, promotional content, and brand visuals. Each prompt includes the recommended settings.",
    outline: [
      "HOW TO USE THESE PROMPTS",
      "QUOTE CARD PROMPTS",
      "SOCIAL MEDIA GRAPHIC PROMPTS",
      "PROMOTIONAL CONTENT PROMPTS",
      "THUMBNAIL PROMPTS",
      "BRAND IDENTITY PROMPTS",
    ],
    prompts: 15,
    steps: 5,
    pages: 5,
    kb: 237,
  },
  "free-font-pairings-guide": {
    intro:
      "Typography is one of the most overlooked brand decisions. Most creators either use the default font or pick whatever looks interesting in the moment. These 10 pairings are strategic — each one creates a specific feeling and is available free on Google Fonts.",
    outline: [
      "HOW TO ACCESS THESE FONTS",
      "PAIRING 1 — THE AUTHORITY",
      "PAIRING 2 — THE MODERN BOLD",
      "PAIRING 3 — THE CREATIVE",
      "PAIRING 4 — THE EXECUTIVE",
      "PAIRING 5 — THE FUTURIST",
      "PAIRING 6 — THE STORYTELLER",
      "PAIRING 7 — THE DISRUPTOR",
      "PAIRING 8 — THE PREMIUM MINIMAL",
      "PAIRING 9 — THE EDUCATOR",
    ],
    prompts: 0,
    steps: 0,
    pages: 4,
    kb: 191,
  },
  "ai-social-media-graphic-system": {
    intro:
      "One of the biggest problems creators have with AI-generated graphics is consistency. Every image looks different. The brand feels fragmented. This 5-prompt system solves that by locking in your visual identity and applying it to every graphic type you need.",
    outline: [
      "STEP 1 — BUILD YOUR BRAND VISUAL IDENTITY PROMPT",
      "PROMPT 1 — QUOTE CARD",
      "PROMPT 2 — EDUCATIONAL CAROUSEL SLIDE",
      "PROMPT 3 — ANNOUNCEMENT GRAPHIC",
      "PROMPT 4 — THREAD COVER GRAPHIC",
      "PROMPT 5 — STORY / REEL COVER",
      "MAINTAINING CONSISTENCY",
    ],
    prompts: 6,
    steps: 0,
    pages: 3,
    kb: 186,
  },
  "removebg-adobe-express-workflow": {
    intro:
      "Professional-looking product photos and graphics used to require a photography studio and expensive software. This workflow creates the same result using two free tools in about 15 minutes. Once you learn it, you will use it constantly.",
    outline: [
      "THE TOOLS",
      "WORKFLOW 1 — PROFESSIONAL PRODUCT PHOTO",
      "WORKFLOW 2 — PERSONAL BRAND PROFILE GRAPHIC",
      "WORKFLOW 3 — PROMOTIONAL CONTENT GRAPHIC",
      "TIPS FOR BETTER RESULTS",
    ],
    prompts: 0,
    steps: 19,
    pages: 3,
    kb: 185,
  },
  "quote-card-design-prompt": {
    intro:
      "Quote cards are one of the highest-save content formats on Instagram and X. A well-designed quote card can travel far beyond your own audience. This prompt generates professional-quality quote card concepts in Ideogram or DALL-E — no design software needed.",
    outline: [
      "THE MASTER QUOTE CARD PROMPT",
      "5 READY-TO-USE QUOTE CARD STYLES",
      "QUOTE GENERATOR PROMPT",
    ],
    prompts: 7,
    steps: 0,
    pages: 3,
    kb: 198,
  },
  "brand-identity-starter-kit": {
    intro:
      "Most people start designing before making the key decisions. The result is a brand that looks inconsistent — different fonts on different posts, colours that change week to week. This kit makes the decisions first so your tools can execute them consistently.",
    outline: [
      "SECTION 1 — BRAND FOUNDATION",
      "SECTION 2 — COLOUR SYSTEM",
      "SECTION 3 — TYPOGRAPHY",
      "SECTION 4 — LOGO DIRECTION",
      "SECTION 5 — VOICE AND TONE",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 150,
  },
  "ai-thumbnail-design-prompt": {
    intro:
      "Your thumbnail is the most important creative decision in your YouTube strategy. A video with a weak thumbnail underperforms regardless of content quality. A video with a strong thumbnail pulls clicks from people who have never heard of you. This prompt generates professional thumbnail concepts using Ideogram.",
    outline: [
      "WHAT MAKES A HIGH-CTR THUMBNAIL",
      "THE THUMBNAIL CONCEPT GENERATOR PROMPT",
      "THUMBNAIL GENERATION PROMPTS FOR IDEOGRAM",
      "THUMBNAIL COPY RULES",
    ],
    prompts: 4,
    steps: 0,
    pages: 3,
    kb: 203,
  },
  "free-stock-photo-sites": {
    intro:
      "Generic stock photos destroy brand credibility. The fake handshakes, the people pointing at laptops — they signal inauthenticity immediately. These 10 sites give you free, commercial-use images that actually look like the work of real photographers.",
    outline: [
      "TIER 1 — BEST OVERALL QUALITY",
      "TIER 2 — CINEMATIC AND EDITORIAL",
      "TIER 3 — AFRICAN AND DIVERSE IMAGERY",
      "TIER 4 — SPECIALITY",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 184,
  },
  "ai-mood-board-prompt": {
    intro:
      "A mood board is not just pretty pictures. It is a strategic visual alignment tool that ensures your brand looks and feels consistent across every touchpoint. This prompt turns your brand description into a complete mood board brief you can use to guide AI image generation, brief a designer, or self-direct your visual identity.",
    outline: [
      "THE MOOD BOARD GENERATOR PROMPT",
      "EXAMPLE OUTPUT — YOUTH TECH BRAND",
      "USING YOUR MOOD BOARD BRIEF",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 190,
  },
  "figma-free-tier-starter-guide": {
    intro:
      "Figma is the professional standard for UI and graphic design. The free tier gives you everything you need to design at a professional level — unlimited personal files, real-time collaboration, thousands of free community resources, and access to the same tools used by designers at the world's biggest companies.",
    outline: [
      "WHAT THE FREE PLAN INCLUDES",
      "GETTING STARTED — YOUR FIRST 30 MINUTES",
      "5 THINGS EVERY CREATOR SHOULD BUILD IN FIGMA",
    ],
    prompts: 0,
    steps: 5,
    pages: 3,
    kb: 188,
  },
  "five-minute-brand-refresh-checklist": {
    intro:
      "You do not need to rebrand. You need to fix the 12 things that are making your brand look inconsistent, unprofessional, or generic. Work through this checklist in one sitting and your brand will look noticeably different by tomorrow.",
    outline: [
      "COLOURS (3 CHECKS)",
      "TYPOGRAPHY (3 CHECKS)",
      "CONTENT LAYOUT (3 CHECKS)",
      "PROFILES AND BIOS (3 CHECKS)",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 194,
  },
  "ai-pattern-texture-guide": {
    intro:
      "Patterns and textures are the underused layer of brand identity. Used correctly, they add depth, personality, and distinctiveness to your visual world. These prompts generate seamless, professional patterns using free AI tools.",
    outline: [
      "BEST FREE TOOLS FOR PATTERN GENERATION",
      "PATTERN PROMPTS",
      "TEXTURE PROMPTS",
      "HOW TO USE PATTERNS",
    ],
    prompts: 6,
    steps: 0,
    pages: 4,
    kb: 206,
  },
  "graphic-design-client-brief-template": {
    intro:
      "Most design revision cycles are caused by one thing: the designer started work before fully understanding what the client wanted. This brief template collects every piece of information you need before you open a design file.",
    outline: [
      "SECTION 1 — PROJECT OVERVIEW",
      "SECTION 2 — BRAND INFORMATION",
      "SECTION 3 — TARGET AUDIENCE",
      "SECTION 4 — DESIGN DIRECTION",
      "SECTION 5 — CONTENT TO INCLUDE",
      "SECTION 6 — TECHNICAL REQUIREMENTS",
      "SECTION 7 — REVISION POLICY",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 156,
  },
  "how-to-use-adobe-firefly-free": {
    intro:
      "Adobe Firefly is Adobe's AI image generation suite — and most creators do not realise how much is genuinely free. You do not need a Creative Cloud subscription to access powerful AI features. This guide covers everything available on the free plan.",
    outline: [
      "WHAT IS INCLUDED IN THE FREE PLAN",
      "FEATURE 1 — TEXT TO IMAGE",
      "FEATURE 2 — GENERATIVE FILL (Most Powerful Feature)",
      "FEATURE 3 — TEXT EFFECTS",
      "MAKING YOUR 25 CREDITS LAST",
    ],
    prompts: 0,
    steps: 10,
    pages: 3,
    kb: 179,
  },
  "ai-assisted-branding-non-designers": {
    intro:
      "You do not need to hire a designer to have a professional brand identity. With the free AI tools available in 2025, anyone who can follow instructions can build a cohesive, polished brand from scratch. This is the complete step-by-step process.",
    outline: [
      "STEP 1 — DEFINE YOUR BRAND (30 minutes)",
      "STEP 2 — GENERATE YOUR COLOUR PALETTE (20 minutes)",
      "STEP 3 — CHOOSE YOUR TYPOGRAPHY (15 minutes)",
      "STEP 4 — CREATE YOUR LOGO (45 minutes)",
      "STEP 5 — BUILD YOUR SOCIAL MEDIA TEMPLATE SET (60 minutes)",
      "STEP 6 — DOCUMENT YOUR BRAND (20 minutes)",
      "TOTAL TIME INVESTMENT",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 160,
  },
  "design-feedback-prompt": {
    intro:
      "Getting honest, useful design feedback is difficult. Friends say it looks nice. Clients say they want something different but cannot explain what. This prompt turns Claude into a detailed design critic — giving specific, actionable feedback on any design you describe.",
    outline: [
      "THE CORE DESIGN CRITIQUE PROMPT",
      "SPECIALISED CRITIQUE PROMPTS",
      "HOW TO ACT ON DESIGN FEEDBACK",
    ],
    prompts: 4,
    steps: 0,
    pages: 3,
    kb: 191,
  },
  "typography-rules": {
    intro:
      "Typography is the invisible architecture of design. When done well, nobody notices it — they just find the content easy to read and the design credible. These rules fix the most common typography mistakes made by creators and beginner designers.",
    outline: [
      "RULE 1 — ESTABLISH HIERARCHY THROUGH SIZE",
      "RULE 2 — LIMIT YOUR TYPE PALETTE",
      "RULE 3 — LINE LENGTH (MEASURE)",
      "RULE 4 — LINE SPACING (LEADING)",
      "RULE 5 — LETTER SPACING (TRACKING)",
      "RULE 6 — CONTRAST MATTERS",
      "RULE 7 — ALIGN WITH INTENTION",
      "RULE 8 — SERIF VS SANS-SERIF",
      "RULE 9 — NEVER STRETCH OR SQUASH FONTS",
      "RULE 10 — USE WEIGHT FOR EMPHASIS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 164,
  },
  "free-icon-libraries": {
    intro:
      "Icons are the visual shorthand of digital communication. A well-chosen icon communicates in less space than a sentence and directs the viewer's eye exactly where you want it. These 7 libraries give you thousands of professional-quality icons at no cost.",
    outline: [
      "LIBRARY 1 — ICONIFY (iconify.design)",
      "LIBRARY 2 — FEATHER ICONS (feathericons.com)",
      "LIBRARY 3 — HEROICONS (heroicons.com)",
      "LIBRARY 4 — FLATICON (flaticon.com)",
      "LIBRARY 5 — THE NOUN PROJECT (thenounproject.com)",
      "LIBRARY 6 — PHOSPHOR ICONS (phosphoricons.com)",
      "LIBRARY 7 — BOOTSTRAP ICONS (icons.getbootstrap.com)",
      "HOW TO USE ICONS EFFECTIVELY",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 157,
  },
  "ai-product-mockup-prompt": {
    intro:
      "Mockups let you show your product before it exists, elevate your brand presentation, and create professional promotional content without a photo shoot. These prompts generate photorealistic product mockups using free AI tools — for physical and digital products alike.",
    outline: [
      "THE MASTER MOCKUP PROMPT",
      "SPECIFIC MOCKUP PROMPTS BY PRODUCT TYPE",
      "REFINING YOUR MOCKUP",
    ],
    prompts: 5,
    steps: 0,
    pages: 3,
    kb: 194,
  },
  "capcut-cheat-sheet": {
    intro:
      "CapCut is the most powerful free video editor for short-form content — but most creators use about 20% of it. This cheat sheet covers the AI features, keyboard shortcuts, and workflow moves that separate fast, polished creators from slow, inconsistent ones.",
    outline: [
      "AI FEATURES (Desktop & Mobile)",
      "ESSENTIAL KEYBOARD SHORTCUTS (Desktop)",
      "WORKFLOW SEQUENCE FOR REELS/TIKTOKS",
      "SPEED EDITING TIPS",
    ],
    prompts: 0,
    steps: 8,
    pages: 3,
    kb: 193,
  },
  "free-luts-colour-grading-pack": {
    intro:
      "Colour grading is the difference between footage that looks like it was shot on a phone and footage that looks like it belongs on Netflix. LUTs (Look Up Tables) are one-click colour presets used by professional colourists. These are the best free sources — and exactly how to use them.",
    outline: [
      "WHAT IS A LUT?",
      "FREE LUT SOURCES",
      "HOW TO APPLY LUTS",
      "LUT INTENSITY GUIDELINES",
      "COLOUR GRADING WORKFLOW SEQUENCE",
    ],
    prompts: 0,
    steps: 14,
    pages: 3,
    kb: 201,
  },
  "short-form-video-editing-checklist": {
    intro:
      "Most creators publish and regret. A 5-minute review before posting catches the errors that quietly tank your performance — bad hooks, weak endings, audio issues, caption mistakes. Run this checklist on every video before it goes live.",
    outline: [
      "HOOK (First 3 Seconds)",
      "PACING AND CUTS",
      "AUDIO",
      "CAPTIONS AND TEXT",
      "VISUAL QUALITY",
      "ENDING AND CTA",
      "PLATFORM-SPECIFIC CHECKS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 179,
  },
  "davinci-resolve-starter-guide": {
    intro:
      "DaVinci Resolve's free version is used by professional filmmakers and broadcast editors worldwide. It is not a limited trial — it is a complete, industry-grade editing suite at no cost. This guide covers what it does, what the free version includes, and how to get started.",
    outline: [
      "WHAT THE FREE VERSION INCLUDES",
      "WHAT THE FREE VERSION DOES NOT INCLUDE",
      "GETTING STARTED — THE 5 PAGES",
      "YOUR FIRST PROJECT — STEP BY STEP",
    ],
    prompts: 0,
    steps: 8,
    pages: 3,
    kb: 192,
  },
  "ai-caption-tools-comparison": {
    intro:
      "Adding captions to your videos can increase views by 40% and watch time significantly. The question is which tool gives you the best captions at the lowest cost. This guide compares the four most used AI caption tools on their free tiers so you can choose the right one for your workflow.",
    outline: [
      "TOOL 1 — CAPCUT (Best Free Overall)",
      "TOOL 2 — DESCRIPT (Best for Editing by Text)",
      "TOOL 3 — SUBMAGIC (Best for Styled Short-Form Captions)",
      "TOOL 4 — WHISPER (via Local Install or HuggingFace)",
      "RECOMMENDATION BY CREATOR TYPE",
    ],
    prompts: 0,
    steps: 0,
    pages: 4,
    kb: 175,
  },
  "hook-formula-swipe-file": {
    intro:
      "Your hook is the first 2-3 seconds of your video. It is the only thing that determines whether someone watches or scrolls. These 30 hook formats are drawn from the highest-performing short-form videos across TikTok, Instagram Reels, and YouTube Shorts. Copy the format, swap the topic.",
    outline: [
      "CURIOSITY HOOKS (Makes them need to know)",
      "RELATABILITY HOOKS (Makes them feel seen)",
      "BOLD CLAIM HOOKS (Creates instant engagement)",
      "VALUE PROMISE HOOKS (Makes them feel they need to watch)",
      "STORY HOOKS (Creates emotional pull)",
      "VISUAL HOOKS (Leads with what is on screen)",
      "HOOK WRITING RULES",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 160,
  },
  "free-music-sfx-sites": {
    intro:
      "Using copyrighted music in your videos will get them muted, removed, or demonetised. Using the wrong free tracks can still get you flagged. These sites provide genuinely royalty-free, commercially safe audio — cleared for use on YouTube, Instagram, TikTok, and beyond.",
    outline: [
      "BACKGROUND MUSIC",
      "SOUND EFFECTS (SFX)",
      "PLATFORM-SPECIFIC GUIDANCE",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 188,
  },
  "ai-colour-grading-prompt": {
    intro:
      "Knowing what look you want and knowing how to achieve it are two different skills. This prompt bridges that gap. Describe your brand aesthetic or desired mood in plain language — and get a specific, technical colour grading recipe you can follow in CapCut, DaVinci Resolve, or Premiere Pro.",
    outline: [
      "THE COLOUR GRADING RECIPE PROMPT",
      "COMMON LOOKS AND THEIR RECIPES",
      "COLOUR GRADING QUICK REFERENCE",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 204,
  },
  "reel-editing-formula": {
    intro:
      "There is a structure behind every high-performing Reel. It is not random. The creators who go viral consistently are not luckier — they are following a tested formula. This guide breaks down the structure, the timing, and the decision points for short-form video that performs.",
    outline: [
      "THE 5-PART REEL FORMULA",
      "TIMING VARIATIONS BY CONTENT TYPE",
      "THE RETENTION EDITING TECHNIQUE",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 185,
  },
  "ai-video-script-to-edit-workflow": {
    intro:
      "The biggest time sink in video creation is not the editing — it is the indecision before editing starts. This workflow eliminates that. It takes you from a raw topic idea to a structured script to a finished edit using AI at every stage.",
    outline: [
      "STAGE 1 — GENERATE YOUR SCRIPT",
      "STAGE 2 — REVIEW AND REFINE YOUR SCRIPT",
      "STAGE 3 — RECORD WITH THE SCRIPT",
      "STAGE 4 — THE EDIT DECISION FRAMEWORK",
      "STAGE 5 — AI-GENERATED VIDEO DESCRIPTION AND HASHTAGS",
    ],
    prompts: 3,
    steps: 8,
    pages: 3,
    kb: 206,
  },
  "capcut-advanced-features-guide": {
    intro:
      "Most creators use CapCut to cut clips, add music, and export. But the features that separate good videos from great videos live in the menus most people never open. This guide covers the advanced features that professional short-form creators use daily.",
    outline: [
      "FEATURE 1 — SILENCE REMOVER",
      "FEATURE 2 — SPEED RAMPING",
      "FEATURE 3 — KEYFRAME ANIMATION",
      "FEATURE 4 — CHROMA KEY (GREEN SCREEN)",
      "FEATURE 5 — AUTO REFRAME",
      "FEATURE 6 — OVERLAY AND BLEND MODES",
      "FEATURE 7 — MOTION BLUR (ON TRANSITIONS)",
      "FEATURE 8 — VOICE ENHANCEMENT",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 159,
  },
  "video-client-delivery-template": {
    intro:
      "How you deliver a completed video project is part of the client experience. A professional delivery builds trust, reduces confusion, prevents unnecessary revision requests, and positions you as someone worth hiring again. This template covers everything.",
    outline: [
      "THE DELIVERY EMAIL/MESSAGE TEMPLATE",
      "DELIVERY CHECKLIST — BEFORE SENDING",
      "MANAGING REVISIONS PROFESSIONALLY",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 194,
  },
  "video-transitions-guide": {
    intro:
      "Amateur editors overuse transitions. Professional editors underuse them. The right transition in the right place is invisible — it serves the story without drawing attention to itself. This guide covers the 10 transitions every creator should know, when to use each one, and the golden rule that governs all of them.",
    outline: [
      "THE GOLDEN RULE OF TRANSITIONS",
      "THE 10 TRANSITIONS WORTH KNOWING",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 181,
  },
  "video-idea-generator-prompt": {
    intro:
      "Content block is not a creativity problem — it is a system problem. Creators who post consistently are not more creative. They have a system for generating ideas on demand. This prompt generates 30 video ideas calibrated to your exact niche, audience, and platform in under 2 minutes.",
    outline: [
      "THE MASTER VIDEO IDEA GENERATOR PROMPT",
      "IDEA REFINEMENT PROMPTS",
      "THE 30-DAY CONTENT CALENDAR SYSTEM",
    ],
    prompts: 4,
    steps: 0,
    pages: 3,
    kb: 197,
  },
  "elevenlabs-free-voiceover-guide": {
    intro:
      "ElevenLabs produces the most realistic AI voices available anywhere. The free tier gives enough credits for consistent content creation. This guide covers setup, getting the best output quality, and how to integrate AI voiceovers into your video workflow.",
    outline: [
      "FREE TIER DETAILS",
      "GETTING STARTED",
      "VOICE QUALITY SETTINGS",
      "SCRIPT FORMATTING FOR BEST RESULTS",
      "CONTENT TYPES BEST SUITED FOR AI VOICEOVER",
      "MAKING YOUR CREDITS LAST",
    ],
    prompts: 0,
    steps: 6,
    pages: 3,
    kb: 183,
  },
  "youtube-long-form-structure-guide": {
    intro:
      "YouTube long-form videos require a completely different structure from short-form. They need to earn attention over 5-15 minutes, maintain retention across multiple sections, and convert viewers into subscribers or buyers.",
    outline: ["THE 7-PART LONG-FORM STRUCTURE"],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 180,
  },
  "premiere-vs-capcut-guide": {
    intro:
      "The right editing tool depends on what you are making, how fast you need to work, and what your current skill level is. This guide gives you an honest comparison based on the actual needs of creators building content businesses in Africa — not an abstract technical comparison.",
    outline: [
      "THE HONEST SUMMARY",
      "CAPCUT — FULL ASSESSMENT",
      "PREMIERE PRO — FULL ASSESSMENT",
      "THE RECOMMENDED PATH FOR AFRICAN CREATORS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 183,
  },
  "broll-shot-list": {
    intro:
      "B-roll is what separates a video that looks professional from one that looks like a talking head recording. B-roll adds visual interest, breaks up long stretches of one shot, and communicates information through imagery. This shot list tells you exactly what to capture for each type of content you make.",
    outline: [
      "WHAT IS B-ROLL?",
      "UNIVERSAL B-ROLL SHOTS (Every Creator Needs These)",
      "B-ROLL BY CONTENT TYPE",
      "B-ROLL SHOOTING TIPS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 178,
  },
  "auto-subtitle-workflow-guide": {
    intro:
      "Videos with subtitles get significantly more views, watch time, and engagement than those without. Most viewers watch social media videos without sound. Subtitles are no longer optional. This guide gives you three workflows — fast, medium, and professional — to add captions to any video.",
    outline: [
      "WORKFLOW 1 — FASTEST (CapCut Auto Captions)",
      "WORKFLOW 2 — FLEXIBLE (Whisper + SRT Import)",
      "WORKFLOW 3 — PROFESSIONAL (Descript)",
      "CAPTION DESIGN BEST PRACTICES",
    ],
    prompts: 0,
    steps: 19,
    pages: 3,
    kb: 197,
  },
  "video-editing-pricing-guide": {
    intro:
      "Video editing is one of the most in-demand freelance skills in the African creator economy in 2025. But most editors undercharge because they have no market reference point. This guide gives you real pricing benchmarks for the Nigerian and broader African market — and a framework for structuring your packages.",
    outline: [
      "MARKET CONTEXT (2025)",
      "SHORT-FORM VIDEO EDITING RATES",
      "LONG-FORM VIDEO EDITING RATES",
      "PACKAGE STRUCTURES THAT SELL",
      "HOW TO RAISE YOUR RATES",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 190,
  },
  "cinematic-lighting-guide": {
    intro:
      "Expensive cameras do not make professional-looking videos. Lighting does. The difference between a video that looks like it was shot on a phone and one that looks like a proper production is almost entirely about how the light was managed.",
    outline: [
      "THE MOST IMPORTANT RULE",
      "WINDOW LIGHT (Best Free Light Source)",
      "PHONE TORCH AND LAMP TRICKS",
      "WHAT TO AVOID",
      "BACKGROUND SETUP TIPS",
      "THE MINIMAL QUALITY SETUP (Zero Budget)",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 175,
  },
  "video-content-repurposing-system": {
    intro:
      "The most efficient creators do not make more content — they make smarter content. One well- produced YouTube video should give you a minimum of 8-12 additional pieces of content across platforms without recording anything new. This system shows you exactly how.",
    outline: [
      "THE SOURCE CONTENT REQUIREMENT",
      "WHAT ONE YOUTUBE VIDEO BECOMES",
      "THE WEEKLY REPURPOSING SCHEDULE",
      "THE AI REPURPOSING PROMPT",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 214,
  },
  "vibecoding-starter-kit": {
    intro:
      "Vibecoding is building software using AI by describing what you want in plain English. No syntax. No Stack Overflow. No years of Computer Science. In 2025, the ability to describe what you want clearly is the skill — not the ability to write code from memory. This kit gets you started.",
    outline: [
      "WHAT IS VIBECODING?",
      "THE VIBECODING TOOL STACK",
      "YOUR FIRST VIBECODING PROJECT — STEP BY STEP",
      "THE VIBECODING STARTER PROMPT",
      "THE GOLDEN RULE OF VIBECODING",
    ],
    prompts: 1,
    steps: 5,
    pages: 3,
    kb: 206,
  },
  "48-hour-website-stack": {
    intro:
      "You do not need to spend weeks building a website. With the right stack and a clear plan, you can go from nothing to a live professional website in 48 hours. This is the exact stack and timeline.",
    outline: ["THE FREE STACK", "HOUR-BY-HOUR PLAN"],
    prompts: 0,
    steps: 21,
    pages: 3,
    kb: 193,
  },
  "landing-page-copy-prompt": {
    intro:
      "A landing page with great design and weak copy will not convert. A landing page with great copy and basic design will. Copy is the strategy. This prompt writes high-converting landing page copy for any product or service — structured for the sections every landing page needs.",
    outline: [
      "THE LANDING PAGE COPY GENERATOR",
      "HEADLINE FORMULAS THAT WORK",
      "COPY AUDIT PROMPT",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 194,
  },
  "lovable-dev-beginner-guide": {
    intro:
      "Lovable is the most powerful vibecoding platform available in 2025. It builds complete, functional web applications — React frontend, Supabase backend, and deployment — from plain English descriptions. This guide gets you from zero to a live app.",
    outline: [
      "WHAT LOVABLE DOES",
      "FREE TIER DETAILS",
      "YOUR FIRST LOVABLE PROJECT",
      "THE FULL PROJECT SPECIFICATION PROMPT",
      "EFFECTIVE ITERATION PROMPTS",
    ],
    prompts: 1,
    steps: 6,
    pages: 3,
    kb: 189,
  },
  "website-brief-template": {
    intro:
      "Starting a website project without a complete brief is the fastest path to endless revisions, scope creep, and unhappy clients. This template collects every piece of information you need before writing a single line of code or making a single design decision.",
    outline: [
      "SECTION 1 — PROJECT OVERVIEW",
      "SECTION 2 — BUSINESS AND AUDIENCE",
      "SECTION 3 — BRAND IDENTITY",
      "SECTION 4 — CONTENT AND PAGES",
      "SECTION 5 — TECHNICAL REQUIREMENTS",
      "SECTION 6 — PROJECT TERMS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 156,
  },
  "free-web-hosting-comparison": {
    intro:
      "You do not need to pay for web hosting to launch a professional website. These four platforms offer genuinely free hosting tiers that can support personal websites, portfolios, landing pages, and even small apps — with no time limits, no watermarks, and no credit card required.",
    outline: [
      "VERCEL (vercel.com) — Recommended for Most Creators",
      "NETLIFY (netlify.com)",
      "GITHUB PAGES (pages.github.com)",
      "RENDER (render.com)",
      "RECOMMENDATION BY USE CASE",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 174,
  },
  "ai-website-audit-prompt": {
    intro:
      "Most websites lose potential clients before they ever reach the contact form. The reasons are usually the same: unclear headline, confusing navigation, weak social proof, or a CTA that asks too much too soon. This prompt gives you a complete, professional website audit using AI.",
    outline: [
      "THE FULL WEBSITE AUDIT PROMPT",
      "QUICK FIXES THAT MOST WEBSITES NEED",
    ],
    prompts: 1,
    steps: 0,
    pages: 2,
    kb: 170,
  },
  "supabase-quickstart-guide": {
    intro:
      "Supabase is the most creator-friendly backend available in 2025. It gives you a PostgreSQL database, user authentication, file storage, and real-time subscriptions — all on a generous free tier — without needing to manage servers. This guide gets you set up and building in under 30 minutes.",
    outline: [
      "WHAT SUPABASE PROVIDES (Free Tier)",
      "GETTING STARTED IN 15 MINUTES",
      "THE 3 FEATURES EVERY CREATOR APP NEEDS",
      "THE VIBECODING SUPABASE PROMPT",
    ],
    prompts: 1,
    steps: 5,
    pages: 3,
    kb: 213,
  },
  "ai-portfolio-site-prompt-sequence": {
    intro:
      "Your portfolio website is your most powerful sales tool. A strong portfolio does not just show work — it tells a story, builds trust, and makes the decision to hire you feel obvious. This 5-prompt sequence builds a client-winning portfolio using AI.",
    outline: [
      "PROMPT 1 — PORTFOLIO STRATEGY",
      "PROMPT 2 — HOMEPAGE COPY",
      "PROMPT 3 — CASE STUDY TEMPLATE",
      "PROMPT 4 — SERVICES PAGE COPY",
      "PROMPT 5 — WEBSITE BUILD SPECIFICATION",
    ],
    prompts: 5,
    steps: 0,
    pages: 3,
    kb: 178,
  },
  "domain-strategy-guide": {
    intro:
      "Your domain name is your digital address. Get it right once and it compounds in value over years. Get it wrong and rebranding later is painful and expensive. This guide covers every decision in the domain process — from choosing the right name to the cheapest place to buy.",
    outline: [
      "DOMAIN NAMING RULES",
      "CHEAPEST DOMAIN REGISTRARS (2025)",
      "DNS SETUP BASICS",
      "DOMAIN PROTECTION CHECKLIST",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 192,
  },
  "ui-colour-system-prompt": {
    intro:
      "Colour in web design is not just about aesthetics — it is about accessibility, hierarchy, and system thinking. A properly designed colour system ensures every element on your site has a defined colour role, passes accessibility standards, and looks consistent across all states. This prompt generates the complete system.",
    outline: [
      "THE COLOUR SYSTEM GENERATOR PROMPT",
      "ACCESSIBILITY RULES FOR COLOUR",
      "COMMON COLOUR MISTAKES IN WEB DESIGN",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 200,
  },
  "nextjs-deployment-guide": {
    intro:
      "Next.js is the framework Lovable and most AI builders use. Deploying it used to require server knowledge. Now it takes 5 minutes. This guide walks through the exact steps to go from a working Next.js project on your computer to a live URL that anyone in the world can visit.",
    outline: [
      "WHAT YOU NEED BEFORE STARTING",
      "OPTION 1 — DEPLOY FROM LOVABLE (Simplest)",
      "OPTION 2 — DEPLOY FROM GITHUB TO VERCEL",
      "ENVIRONMENT VARIABLES (For Apps with API Keys)",
      "AUTOMATIC DEPLOYMENTS",
      "COMMON DEPLOYMENT ERRORS AND FIXES",
    ],
    prompts: 0,
    steps: 13,
    pages: 3,
    kb: 170,
  },
  "website-client-proposal-template": {
    intro:
      "A website proposal that wins is not the longest one or the cheapest one — it is the one that makes the client feel most understood. This template is built around that principle: demonstrate that you understand their situation better than they expected, and the price conversation becomes secondary.",
    outline: [
      "SECTION 1 — OPENING (Show You Listened)",
      "SECTION 2 — MY APPROACH",
      "SECTION 3 — DELIVERABLES AND TIMELINE",
      "SECTION 4 — INVESTMENT",
      "SECTION 5 — WHAT I NEED FROM YOU",
      "SECTION 6 — NEXT STEPS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 153,
  },
  "responsive-design-checklist": {
    intro:
      "Over 70% of web traffic in Nigeria comes from mobile devices. A website that looks good on desktop and breaks on mobile is a website that fails most of its visitors. This checklist ensures every website you build or review works correctly across all screen sizes.",
    outline: [
      "BREAKPOINT TARGETS",
      "MOBILE CHECKLIST",
      "TYPOGRAPHY CHECKLIST",
      "LAYOUT CHECKLIST",
      "PERFORMANCE CHECKLIST",
      "THE SQUISH TEST",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 157,
  },
  "fix-my-code-prompt": {
    intro:
      "Everyone who builds with AI code tools eventually gets stuck. The app was working, then it broke. Or something never worked and you do not know why. These prompts get you unstuck faster — and teach you to ask better debugging questions.",
    outline: [
      "THE MASTER DEBUGGING PROMPT",
      "SPECIALISED DEBUGGING PROMPTS",
      "DEBUGGING PRINCIPLES",
    ],
    prompts: 5,
    steps: 0,
    pages: 3,
    kb: 192,
  },
  "free-api-integration-prompt-guide": {
    intro:
      "APIs are what make websites dynamic and powerful. They let your site do things — check weather, process payments, send emails, generate AI responses — without you building those features from scratch. These are the most useful free APIs for creators and the exact prompts to integrate them.",
    outline: [
      "API 1 — OPENWEATHER (Free Weather Data)",
      "API 2 — GOOGLE MAPS (Free Tier)",
      "API 3 — RESEND (Free Email)",
      "API 4 — PAYSTACK (Nigerian Payments)",
      "API 5 — ANTHROPIC (AI in Your App)",
    ],
    prompts: 5,
    steps: 0,
    pages: 3,
    kb: 180,
  },
  "website-copy-prompt-system": {
    intro:
      "Website copy is the most important and most overlooked part of building a website. Most creators spend weeks on design and hours on copy — and wonder why the site does not convert. This prompt system writes professional copy for every major website section.",
    outline: ["BEFORE YOU START — THE COPY FOUNDATION", "SECTION PROMPTS"],
    prompts: 7,
    steps: 0,
    pages: 3,
    kb: 188,
  },
  "website-client-onboarding-template": {
    intro:
      "The onboarding process sets the tone for the entire client relationship. A professional, organised onboarding signals that you are serious about your work. A disorganised one creates anxiety and sets up future problems. This template covers everything to send a new client from day one.",
    outline: [
      "THE WELCOME MESSAGE (Send Within 24 Hours of Deposit)",
      "THE ONBOARDING QUESTIONNAIRE",
      "THE MILESTONE NOTIFICATION TEMPLATE",
    ],
    prompts: 2,
    steps: 10,
    pages: 3,
    kb: 188,
  },
  "free-illustration-libraries": {
    intro:
      "Illustrations add personality, warmth, and distinctiveness to websites that generic stock photos cannot. The right illustration set makes a website feel designed rather than assembled. These 6 libraries give you free, high-quality illustrations compatible with modern web development.",
    outline: [
      "LIBRARY 1 — UNDRAW (undraw.co)",
      "LIBRARY 2 — STORYSET BY FREEPIK (storyset.com)",
      "LIBRARY 3 — HUMAAANS (humaaans.com)",
      "LIBRARY 4 — BLUSH (blush.design)",
      "LIBRARY 5 — ILLUSTRATIOUS (illustratious.com)",
      "LIBRARY 6 — OPENPEEPS (openpeeps.com)",
      "HOW TO USE ILLUSTRATIONS EFFECTIVELY",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 151,
  },
  "tailwind-css-cheat-sheet": {
    intro:
      "Tailwind CSS is the styling framework used by most AI builders including Lovable and Bolt. Understanding the most common utility classes lets you direct AI to make precise styling changes — and understand the code it generates. This cheat sheet covers the classes you will use in 80% of web projects.",
    outline: [
      "LAYOUT",
      "SPACING",
      "TYPOGRAPHY",
      "BACKGROUNDS AND BORDERS",
      "RESPONSIVE PREFIXES",
      "COMMON COMPONENT PATTERNS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 167,
  },
  "website-launch-ready-checklist": {
    intro:
      "Launching a website with basic errors destroys the credibility you spent weeks building. A broken contact form, a missing favicon, an incorrect meta title — they all signal that you are not as professional as your design suggests. Run this checklist before every launch.",
    outline: [
      "CONTENT AND COPY",
      "TECHNICAL",
      "FORMS AND FUNCTIONALITY",
      "SEO AND META",
      "LEGAL AND ACCESSIBILITY",
      "LAUNCH ANNOUNCEMENT PREP",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 159,
  },
  "paystack-integration-guide": {
    intro:
      "Paystack is the payment infrastructure of the Nigerian internet. It accepts cards, bank transfers, USSD, and mobile money across Africa. There are no monthly fees — only a small percentage per transaction. This guide gets you from zero to accepting live payments on your website.",
    outline: [
      "PAYSTACK FREE TIER DETAILS",
      "GETTING STARTED — 10 MINUTES TO FIRST INTEGRATION",
      "THE PAYSTACK INTEGRATION PROMPT",
      "WHAT TO SELL ON PAYSTACK",
      "PAYSTACK PAYMENT LINK (Simplest Option)",
    ],
    prompts: 1,
    steps: 5,
    pages: 3,
    kb: 187,
  },
  "ai-ux-wireframe-prompt": {
    intro:
      "A wireframe is a visual blueprint of a page — what goes where, what the user can do, and in what order they encounter information. Before writing any code or prompting any builder, a wireframe spec ensures everyone (including the AI) understands exactly what needs to be built.",
    outline: [
      "THE WIREFRAME SPECIFICATION PROMPT",
      "USING YOUR WIREFRAME SPEC",
      "QUICK WIREFRAME PROMPTS FOR COMMON PAGES",
    ],
    prompts: 3,
    steps: 0,
    pages: 3,
    kb: 198,
  },
  "are-you-the-problem-free-chapter": {
    kind: "excerpt",
    book: "are-you-the-problem",
    seo: "Read a free chapter of Are You the Problem? by Aniekan Israel: the mental patterns that keep talented people stuck, and the shifts that get you moving.",
    intro:
      "This is a free excerpt from 'Are You the Problem?' — Aniekan Israel's book on the mental patterns that keep talented people stuck, and the thinking shifts that unlock movement. If this chapter resonates, the full book is available at anyisrael.com.",
    outline: [
      "CHAPTER ONE: THE QUESTION THAT CHANGES EVERYTHING",
      "THE VICTIM IDENTITY",
      "THE SHIFT",
      "THE THREE QUESTIONS",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 194,
  },
  "personal-brand-audit-checklist": {
    intro:
      "Most people have a personal brand whether they have built one intentionally or not. The question is whether it is working for you or against you. This audit gives you an honest picture of where your brand stands across every dimension that matters.",
    outline: [
      "SECTION 1 — CLARITY (Can people immediately understand who you are?)",
      "SECTION 2 — CONSISTENCY (Does your brand look and sound like one thing?)",
      "SECTION 3 — CREDIBILITY (Does your brand make people trust you?)",
      "SECTION 4 — CONNECTION (Does your brand make people care about you personally?)",
      "SECTION 5 — CONVERSION (Does your brand produce tangible results?)",
      "SCORING YOUR AUDIT",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 163,
  },
  "x-profile-optimisation-guide": {
    intro:
      "Your X profile is the first thing people see when they click your name. In under 5 seconds, they decide whether to follow, click through, or scroll on. Most profiles waste that 5 seconds. This guide covers every element — and exactly what it should say and do.",
    outline: [
      "PROFILE PHOTO",
      "DISPLAY NAME",
      "USERNAME (@HANDLE)",
      "BIO (160 characters)",
      "HEADER IMAGE (BANNER)",
      "PINNED TWEET",
      "LOCATION AND WEBSITE",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 187,
  },
  "daily-execution-planner": {
    intro:
      "The difference between a productive day and a wasted one is almost always decided before the day begins. This planner is a single-page daily system built around one principle: clarity before action. You cannot execute well on things you have not defined clearly.",
    outline: [
      "NIGHT BEFORE (5 minutes — the most important 5 minutes)",
      "MORNING (2 minutes — set the frame before touching the phone)",
      "DURING THE DAY — TIME BLOCK STRUCTURE",
      "EVENING REVIEW (5 minutes)",
      "THE RULES OF THIS SYSTEM",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 157,
  },
  "five-core-beliefs-high-performers": {
    intro:
      "High performance is not a personality type. It is not reserved for the naturally gifted, the well-connected, or those who started earlier. It is a set of beliefs — consistently held, consistently acted on — that produce consistently different outcomes.",
    outline: [
      "BELIEF 1 — RESULTS ARE EARNED, NOT ASSIGNED",
      "BELIEF 2 — THE STANDARD IS THE STANDARD",
      "BELIEF 3 — SPEED IS A DECISION",
      "BELIEF 4 — DISCOMFORT IS THE CURRICULUM",
      "BELIEF 5 — THE LONG GAME ALWAYS WINS",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 178,
  },
  "niche-clarity-framework": {
    intro:
      "Niche confusion is the most common reason personal brands fail to gain traction. It is not lack of talent. It is not lack of content. It is not lack of effort. It is the inability to answer clearly: what exactly do I stand for, for whom, and why does it matter? This framework answers all three.",
    outline: [
      "STAGE 1 — THE INTERSECTION AUDIT",
      "STAGE 2 — THE SPECIFICITY TEST",
      "STAGE 3 — THE ONE-SENTENCE NICHE STATEMENT",
      "STAGE 4 — THE 30-DAY NICHE TEST",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 188,
  },
  "personal-brand-statement-builder": {
    intro:
      "A personal brand statement is not a tagline. It is not a mission statement. It is the distilled truth of who you are, who you serve, and what you stand for — compressed into language precise enough to guide every content decision, every collaboration, and every offer you build. This guide builds it step by step.",
    outline: [
      "WHY MOST BRAND STATEMENTS FAIL",
      "THE BUILD PROCESS",
      "THE BRAND STATEMENT FORMULA",
      "TESTING YOUR STATEMENT",
    ],
    prompts: 3,
    steps: 0,
    pages: 3,
    kb: 194,
  },
  "30-day-consistency-planner": {
    intro:
      "Consistency is not willpower. It is architecture. The creators who show up every day are not more disciplined than those who do not. They have built systems that make showing up easier than not showing up. This 30-day planner is that system.",
    outline: [
      "THE BEFORE YOU START SETUP (Do this before Day 1)",
      "THE 30-DAY TRACKER",
      "DAY 30 REVIEW",
      "RULES FOR THE 30 DAYS",
    ],
    prompts: 0,
    steps: 0,
    pages: 3,
    kb: 177,
  },
  "content-voice-workbook": {
    intro:
      "Your voice is the most defensible competitive advantage you have as a creator. Skills can be learned. Topics can be copied. But the specific way you see the world — the references you reach for, the sentences you construct, the things you cannot help but say — that is harder to replicate.",
    outline: [
      "PART 1 — YOUR NATURAL VOICE (What already exists)",
      "PART 2 — YOUR VOICE SIGNATURE (What makes it yours)",
      "PART 3 — APPLYING YOUR VOICE",
    ],
    prompts: 2,
    steps: 0,
    pages: 3,
    kb: 201,
  },
  "young-african-builder-manifesto-template": {
    intro:
      "This is Resource 100 in the series. It is the last one — and the most important. Everything before this was a tool. This is the statement that makes the tools matter. A manifesto is the public declaration of what you believe, who you are building for, and the future you are committed to creating.",
    outline: [
      "WHAT A MANIFESTO IS",
      "THE YOUNG AFRICAN BUILDER MANIFESTO TEMPLATE",
      "ANIEKAN ISRAEL'S MANIFESTO",
      "WHAT TO DO WITH YOUR MANIFESTO",
    ],
    prompts: 1,
    steps: 0,
    pages: 3,
    kb: 206,
  },
};
