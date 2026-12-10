import sanitizeHtml from 'sanitize-html';

// Post bodies come from the admin editor, but are cleaned again before they
// are shown, so nothing unexpected (scripts, inline handlers, iframes from
// unknown sites) can ever reach visitors.
export function cleanPostHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 's', 'u', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      ol: ['start'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https', 'http'] },
    transformTags: {
      a: (tag, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href ?? '') && !/anyisrael\.com/i.test(attribs.href ?? '');
        const { target: _t, rel: _r, ...rest } = attribs;
        void _t;
        void _r;
        return { tagName: 'a', attribs: external ? { ...rest, target: '_blank', rel: 'noopener noreferrer' } : rest };
      },
      img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
      h1: 'h2',
    },
    exclusiveFilter: (frame) => frame.tag === 'a' && !frame.attribs.href,
  });
}
