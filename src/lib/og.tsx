import { ImageResponse } from 'next/og';
import { SITE_URL } from '@/lib/site-config';

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded share card (WhatsApp / X / LinkedIn previews). */
export function ogCard({
  eyebrow,
  title,
  subtitle,
  image,
  brand = 'personal',
}: {
  eyebrow: string;
  title: string;
  subtitle?: string | null;
  image?: string | null;
  /** 'swift' = the SwiftCreator portfolio: gold accent and agency name. */
  brand?: 'personal' | 'swift';
}) {
  const swift = brand === 'swift';
  const host = SITE_URL.replace(/^https?:\/\//, '');
  // Covers kept in /public (e.g. /covers/x.png) need an absolute URL here.
  const src = image?.startsWith('/') ? `${SITE_URL}${image}` : image;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#000000',
          color: '#edeff2',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 64,
          }}
        >
          <div style={{ display: 'flex', fontSize: 22, letterSpacing: 4, color: '#8a8f98' }}>
            {eyebrow.toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: src ? 60 : 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
              {title}
            </div>
            {subtitle ? (
              <div style={{ display: 'flex', marginTop: 24, fontSize: 28, color: '#8a8f98', lineHeight: 1.35 }}>
                {subtitle.length > 140 ? `${subtitle.slice(0, 137)}…` : subtitle}
              </div>
            ) : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 22, letterSpacing: 3, color: '#c7cbd1' }}>
            <div style={{ display: 'flex', width: 10, height: 10, borderRadius: 10, background: swift ? '#FFD159' : '#c7cbd1', marginRight: 14 }} />
            {swift ? 'SWIFTCREATOR · WEBSITES LIVE IN 24 HOURS' : `ANIEKAN ISRAEL · ${host.toUpperCase()}`}
          </div>
        </div>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" width={460} height={630} style={{ objectFit: 'cover', borderLeft: '1px solid #23262c' }} />
        ) : null}
      </div>
    ),
    OG_SIZE
  );
}
