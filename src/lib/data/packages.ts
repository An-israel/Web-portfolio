// ------------------------------------------------------------
// Fixed-price packages and monthly care plans, shown on /services and
// mentioned on the home page. Prices are in naira.
// `service` is the /hire option the "Start" button preselects.
// ------------------------------------------------------------

export interface Package {
  key: string;
  title: string;
  price: string;
  /** Short line under the price, e.g. "one-off" or "a month". */
  priceNote: string;
  timeline?: string;
  summary: string;
  includes: string[];
  service: string;
  highlight?: boolean;
}

/** The lowest price on the site, used wherever we say "from". */
export const PACKAGES_FROM = '₦300,000';

export const PACKAGES: Package[] = [
  {
    key: 'brand-starter',
    title: 'Brand Starter',
    price: '₦300,000',
    priceNote: 'one-off',
    timeline: '1 to 2 weeks',
    summary: 'A brand that looks like you mean business, ready to use on day one.',
    includes: ['Logo in every format', 'Colours and fonts', 'One-page brand guide', 'Social media templates'],
    service: 'brand',
  },
  {
    key: 'launch',
    title: 'Launch',
    price: '₦450,000',
    priceNote: 'one-off',
    timeline: '3 weeks',
    summary: 'Your brand and a website that explains what you do and brings in enquiries.',
    includes: ['Everything in Brand Starter', 'Website of up to 5 pages', 'Copy edit of your words', 'Basic SEO and analytics'],
    service: 'website',
    highlight: true,
  },
  {
    key: 'growth',
    title: 'Growth',
    price: '₦700,000',
    priceNote: 'to ₦1M, based on what you need',
    timeline: '4 to 5 weeks',
    summary: 'A full identity and a bigger site or online store, built to sell.',
    includes: ['Full brand identity', 'Website of up to 10 pages, or a Shopify store', 'Blog', 'Booking or enquiry forms'],
    service: 'store',
  },
];

export const ADD_ONS: Package[] = [
  {
    key: 'ai',
    title: 'AI add-on',
    price: '+₦250,000',
    priceNote: 'with any package',
    timeline: '1 week',
    summary: 'A Claude-powered chat or product adviser that answers customers and points them to the right thing to buy.',
    includes: ['Set up with your own products and FAQs', 'Answers customer questions on your site', 'Recommends the right product or service'],
    service: 'webapp',
  },
];

export const CARE_PLANS: Package[] = [
  {
    key: 'care',
    title: 'Care plan',
    price: '₦75,000',
    priceNote: 'a month',
    summary: 'Your site stays fast, safe and up to date, without you thinking about it.',
    includes: ['Hosting and domain looked after', 'Updates and fixes', 'Up to 2 hours of changes', 'Short monthly report'],
    service: 'care',
  },
  {
    key: 'care-content',
    title: 'Care plus content',
    price: '₦150,000',
    priceNote: 'a month',
    summary: 'Everything in the care plan, plus fresh design work every month.',
    includes: ['Everything in the care plan', '4 social graphics or one landing page a month'],
    service: 'care',
  },
];

export const PACKAGE_TERMS =
  'Half upfront, half before launch. Two rounds of changes are included, then extra work is billed by the hour.';
