-- ============================================================
-- Draft article: "What Claude Opus 5.6 is good at, where it falls short,
-- and what it has done for me". Saved as a DRAFT (published = false).
-- Notes in [ADD: …] are for Aniekan to fill in before publishing:
-- finish them in Admin → Blog, add a cover, then tick "Published".
-- Safe to re-run: never overwrites the post once it exists.
-- ============================================================

insert into public.posts (slug, title, excerpt, cover_url, body_html, topic, mode, seo_title, seo_description, published, published_at)
values (
  'claude-opus-5-6-strengths-weaknesses-my-experience',
  'Claude Opus 5.6: what it''s good at, where it falls short, and what it has done for me',
  'I use Claude every day to run my design studio and my personal brand. Here is my honest view of Opus 5.6: where it saves me hours, where it still needs me, and how I get the best out of it.',
  null,
  $body$<p><strong>[ADD: one or two sentences on when you started using Opus 5.6 and what you mostly use it for.]</strong></p>

<p>I run SwiftCreator, a studio that builds websites in 24 hours and does brand design and ads. I also coach young people on mindset, write books and post videos almost every day. That is a lot for one person. AI is the reason I can do it without a big team, and Claude is the tool I lean on most. This is my honest view of Opus 5.6 after using it on my own work, not a review written from a spec sheet.</p>

<h2>What is Claude Opus 5.6?</h2>
<p>Opus is the most capable family of models from Anthropic, the company behind Claude. Opus 5.6 is the version I have been using. You can talk to it in the Claude app, but the way I get the most from it is Claude Code, where it can read and change the code of my website, run checks and open changes for me to approve.</p>

<h2>Where it is strong</h2>

<h3>1. It can carry a big task from start to finish</h3>
<p>The biggest difference for me is that I can hand it a whole job, not just a question. "Add a second book to my site, fix the price of the first one, and make the page wording fit each book" is one request. It reads the code, makes the changes, tests them and tells me what it did. I review and approve.</p>
<p>[ADD: your best example of a big task Opus 5.6 handled for you.]</p>

<h3>2. It keeps the details straight</h3>
<p>When a project is long, small details matter: the exact price, the right link, the colour of my brand, a rule I gave it weeks ago. It is good at holding those together across a long piece of work, and it checks its own changes before calling something done.</p>

<h3>3. It writes in a clear, human way when you give it direction</h3>
<p>Scripts, captions, articles, sales pages. Give it your voice and your examples and the first draft is usually close. I still edit, but I am editing, not starting from a blank page.</p>

<h3>4. It tells you when something is wrong</h3>
<p>The part I trust most: it doesn't just agree with me. When my website's images broke, it found the cause (a free plan limit) instead of guessing. When I asked for something that might cause a problem later, it said so and suggested a safer way.</p>
<p>[ADD: a time it pushed back or caught a mistake you would have missed.]</p>

<h2>Where it falls short</h2>

<h3>1. It only knows what you tell it</h3>
<p>It doesn't know your audience, your prices, your story or what happened in your business yesterday. If your brief is vague, the result is generic. The quality of what you get is tied to the quality of what you give.</p>

<h3>2. It can still be confidently wrong</h3>
<p>It is careful, but it is not perfect. It can misread a request or get a fact wrong, and it says it in the same calm tone as everything else. Anything that goes in front of clients or customers, I check myself.</p>
<p>[ADD: a mistake you caught, and how you caught it.]</p>

<h3>3. It can't replace your judgement or your taste</h3>
<p>It can give me ten designs or ten hooks. Choosing the one that fits my audience is still my job. The same goes for anything that touches money, people's private information or my reputation.</p>

<h3>4. It costs money and attention</h3>
<p>The best models are not the cheapest, and long sessions use a lot. It also takes attention: you need to read what it did, approve changes and test the result. It saves time, but it is not "press a button and walk away".</p>
<p>[ADD: how you think about the cost compared to what it saves you.]</p>

<h2>What it has done for me</h2>
<p>[ADD: confirm which of these you did with Opus 5.6. Some of my earlier work with Claude ran on Opus 5.5, so keep only what is accurate.]</p>
<ul>
  <li><strong>My website:</strong> built and keeps improving anyisrael.com and my SwiftCreator portfolio, including the blog, the books pages, a free resources library and my link-in-bio page.</li>
  <li><strong>My books:</strong> set up the sales pages for <a href="/books">Are You the Problem? and The Speed Advantage</a>, plus mockups for promoting them.</li>
  <li><strong>A teleprompter I use to record:</strong> a camera page on my site that shows my script a few lines at a time, so I can record videos without forgetting what to say.</li>
  <li><strong>Content:</strong> video ideas based on which of my videos performed best, full scripts, carousels and long posts.</li>
  <li><strong>Problem solving:</strong> finding why things broke on my site and fixing them, often before customers noticed.</li>
</ul>
<p>[ADD: the result that matters most to you: time saved, clients won, money made or followers gained. Use your own numbers only.]</p>

<h2>How I get the best out of it</h2>
<ol>
  <li><strong>Give it context.</strong> Who it's for, what you want, what you don't want, and an example of good work.</li>
  <li><strong>Work in small steps.</strong> One clear request at a time beats one huge vague one.</li>
  <li><strong>Make it show you before it publishes.</strong> Ask for a draft, a screenshot or a preview first.</li>
  <li><strong>Correct it out loud.</strong> When I don't like something, I say exactly why. It adjusts fast.</li>
  <li><strong>Stay the one who decides.</strong> It does the heavy lifting. I make the calls.</li>
</ol>

<h2>Should you use it?</h2>
<p>If you are a creator, freelancer or small business owner doing the work of five people, yes, it is worth trying. Start with one task that eats your time every week and hand that to it first. Just remember that it multiplies what you bring. Bring clear thinking and your own voice, and it makes you faster and better. Bring nothing, and it gives you something that sounds like everyone else.</p>
<p>[ADD: your closing line, in your own words.]</p>$body$,
  'AI',
  'original',
  'Claude Opus 5.6 review: strengths, weaknesses and my experience',
  'An honest, hands-on view of Claude Opus 5.6 from a designer and creator: where it saves hours, where it falls short, and how to get the best out of it.',
  false,
  now()
)
on conflict (slug) do nothing;
