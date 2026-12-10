import { createHmac, timingSafeEqual } from 'node:crypto';

// Short-lived signed download links for the free resources:
//   /api/resources/download/<slug>?t=<expires>.<signature>
// Handed out only after an email is left (see /api/subscribe).

const TTL_SECONDS = 60 * 60; // links work for an hour

function secret(): string {
  const s = process.env.DOWNLOAD_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (s) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('DOWNLOAD_SECRET (or SUPABASE_SERVICE_ROLE_KEY) is not set');
  return 'local-dev-only';
}

const sign = (slug: string, exp: number, key = secret()) =>
  createHmac('sha256', key).update(`${slug}.${exp}`).digest('base64url');

export function makeDownloadToken(slug: string, now = Date.now(), key?: string): string {
  const exp = Math.floor(now / 1000) + TTL_SECONDS;
  return `${exp}.${sign(slug, exp, key)}`;
}

export function verifyDownloadToken(slug: string, token: string | null, now = Date.now(), key?: string): boolean {
  if (!token) return false;
  const [expRaw, sig] = token.split('.');
  const exp = Number(expRaw);
  if (!Number.isInteger(exp) || !sig || exp < Math.floor(now / 1000)) return false;
  const expected = Buffer.from(sign(slug, exp, key));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export const downloadPath = (slug: string, token: string) =>
  `/api/resources/download/${encodeURIComponent(slug)}?t=${encodeURIComponent(token)}`;
