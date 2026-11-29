import type { Artwork } from '@optcg/cards';

/**
 * The only place that knows where card art lives (PROMPT.md "Attribution and takedown readiness").
 * One base URL per source; a source can be swapped or disabled here without touching any data.
 * Fallback order per artwork (ADR 0007): optcgapi `card_image` → arjunkai → text-only card face. A card
 * read from a Limitless page (a set optcgapi lacks, ADR 0015) uses the Limitless CDN scan instead of
 * optcgapi (the owner's call, 2026-11-29), until optcgapi has the set.
 */
export const IMAGE_SOURCES = {
  optcgapi: {
    base: 'https://optcgapi.com/media/static/Card_Images/',
    enabled: true,
    about: 'https://optcgapi.com/documentation',
  },
  /** The scans Limitless card pages show (600 x 838 WebP, SAMPLE), for sets optcgapi lacks. */
  limitless: {
    base: 'https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/one-piece/',
    enabled: true,
    about: 'https://onepiece.limitlesstcg.com',
  },
  /** Off until its maintainer approves third-party use (data-sources.md, "Terms risk"). */
  arjunkai: {
    base: 'https://optcg-api.arjunbansal-ai.workers.dev/images/',
    enabled: false,
    about: 'https://github.com/arjunkai/optcg-api',
  },
} as const;

/** Hosts the service worker may cache images from. */
export const IMAGE_HOSTS = Object.values(IMAGE_SOURCES).map((s) => new URL(s.base).host);

/** Image URLs to try for one artwork, in fallback order. Empty means "draw the text card". */
export function imageCandidates(artwork: Artwork | undefined): string[] {
  if (!artwork) return [];
  const out: string[] = [];
  const { optcgapi, limitless, arjunkai } = IMAGE_SOURCES;
  if (optcgapi.enabled && artwork.source === 'optcgapi' && artwork.imageUrls.full) {
    out.push(optcgapi.base + artwork.imageUrls.full);
  }
  if (limitless.enabled && artwork.source === 'limitless' && artwork.imageUrls.full) {
    out.push(limitless.base + artwork.imageUrls.full);
  }
  // arjunkai keys images by official printing id; ids with "#" are ours, not official.
  if (arjunkai.enabled && !artwork.artworkId.includes('#'))
    out.push(arjunkai.base + artwork.artworkId);
  return out;
}
