/**
 * Every English printing Limitless lists (ADR 0015, amended 2026-12-15). optcgapi.com has no row for
 * many promotional printings and a few promo cards; Limitless lists them all, one page per product, each
 * with its scan. Two index pages name the products (`/cards`, `/cards/promos`), so a run reads about
 * 150 pages, one every 1.5 s, cached like the card pages.
 */
import type { Artwork, Card } from '../src/schema.ts';
import { LIMITLESS_IMAGE_BASE } from './sources.ts';

export interface LimitlessPrint {
  /** Card number, such as `ST01-012`. */
  id: string;
  /** The printing's suffix in its scan's name (`p4`); empty for the base printing. */
  suffix: string;
  /** Path below LIMITLESS_IMAGE_BASE. */
  image: string;
  /** Product code (`OP-18`), or `P` for a promotional product. */
  product: string;
  /** The product's name on Limitless, such as "Tournament Pack Vol.5". */
  title: string;
}

/** Product page slugs on an index page, in its order. */
export function limitlessProductSlugs(html: string): string[] {
  const slugs = [...html.matchAll(/href="?\/cards\/([a-z0-9]+(?:-[a-z0-9]+)+)["\s>]/g)].map(
    (m) => m[1]!,
  );
  return [...new Set(slugs)];
}

const BOOSTER_SLUG = /^(op|eb|st|prb|peb)(\d{2})-/;

/** `op18-the-dominance-of-god` is `OP-18`; a slug with no set number is a promotional product. */
export function productOfSlug(slug: string): string {
  const m = BOOSTER_SLUG.exec(slug);
  return m ? `${m[1]!.toUpperCase()}-${m[2]!}` : 'P';
}

/** The printings on one product page (read with `?unique=prints`). */
export function parsePrints(html: string, slug: string): LimitlessPrint[] {
  const title = (/<title>([^<]*?)\s+–/.exec(html)?.[1] ?? slug)
    .replace(/\s*\([A-Z0-9-]+\)$/, '')
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
  const out: LimitlessPrint[] = [];
  const re = /<a href="?\/cards\/([A-Z0-9]+-\d{3})(?:\?v=\d+)?"?\s*>\s*<img [^>]*?src="([^"]+)"/g;
  for (const [, id, src] of html.matchAll(re)) {
    if (!src!.startsWith(LIMITLESS_IMAGE_BASE)) continue;
    const image = src!.slice(LIMITLESS_IMAGE_BASE.length);
    // Only a scan named for this card, the same check as the card page's own scan.
    const name = new RegExp(`^${id!}(?:_([a-z]+\\d*))?_EN\\.\\w+$`).exec(image.split('/').at(-1)!);
    if (!name) continue;
    out.push({ id: id!, suffix: name[1] ?? '', image, product: productOfSlug(slug), title });
  }
  return out;
}

/** The words that tell one promotional product from another, spelled the same for both sources. */
function words(label: string): Set<string> {
  const s = label
    .toLowerCase()
    .replace(/championship|\bcs\b/g, 'cs')
    .replace(/online|offline|stores?/g, ' ')
    .replace(/\b20(\d\d)\b/g, '$1')
    .replace(/vol\.?\s*0*(\d+)/g, ' v$1 ')
    .replace(/one piece|version|edition|card collection|special|players\b/g, (w) =>
      w === 'players' ? 'player' : ' ',
    );
  return new Set(s.match(/[a-z0-9]+/g) ?? []);
}

/** How alike two product names are, 0 to 1 (shared words over all words). */
export function alike(a: string, b: string): number {
  const x = words(a);
  const y = words(b);
  const both = [...x].filter((w) => y.has(w)).length;
  return both === 0 ? 0 : both / (x.size + y.size - both);
}

/** Names at least this alike are taken for one product. */
const SAME = 0.6;

/**
 * Adds to a card the printings it lacks, and gives a scan to the ones that have none. The two sources
 * name and number promos differently (`_pr1` "CS 2024 Event Pack" is `_p5` "Championship 2024 Event
 * Pack"), so printings are paired by id, then by product, then by name; and no more are added than
 * Limitless lists above what the card has, the least familiar names first. A printing listed twice
 * would be worse than one that waits for its name to be settled.
 */
export function addPrints(
  card: Card,
  prints: readonly LimitlessPrint[],
): { added: Artwork[]; imaged: string[] } {
  const imaged: string[] = [];
  const taken = new Set<Artwork>();
  const free = () => card.artworks.filter((a) => !taken.has(a));
  const pair = (a: Artwork, p: LimitlessPrint) => {
    taken.add(a);
    if (a.imageUrls.full) return;
    a.imageUrls = { full: p.image };
    a.source = 'limitless';
    imaged.push(a.artworkId);
  };
  const idOf = (p: LimitlessPrint) => (p.suffix ? `${card.id}_${p.suffix}` : card.id);
  const pairAll = (
    list: readonly LimitlessPrint[],
    find: (p: LimitlessPrint) => Artwork | undefined,
  ) =>
    list.filter((p) => {
      const a = find(p);
      if (a) pair(a, p);
      return !a;
    });
  let rest = pairAll(prints, (p) =>
    free().find((a) => a.artworkId === idOf(p) && a.product === p.product),
  );
  rest = pairAll(rest, (p) =>
    p.product === 'P' ? undefined : free().find((a) => a.product === p.product),
  );
  const likeness = (p: LimitlessPrint) =>
    Math.max(
      0,
      ...free()
        .filter((a) => a.product === 'P' && p.product === 'P')
        .map((a) => alike(a.label ?? '', p.title)),
    );
  rest = pairAll(rest, (p) => {
    const best = likeness(p);
    if (best < SAME) return undefined;
    return free().find((a) => a.product === 'P' && alike(a.label ?? '', p.title) === best);
  });
  const short = Math.max(0, prints.length - card.artworks.length);
  const chosen = new Set([...rest].sort((a, b) => likeness(a) - likeness(b)).slice(0, short));
  const added = rest
    .filter((p) => chosen.has(p))
    .map((p): Artwork => {
      const a: Artwork = {
        artworkId: freeId(card.artworks, idOf(p)),
        imageUrls: { full: p.image },
        source: 'limitless',
        product: p.product,
        rarity: card.rarity,
      };
      if (p.product === 'P') a.label = p.title;
      else if (p.suffix) a.label = 'Alternate Art';
      card.artworks.push(a);
      return a;
    });
  return { added, imaged };
}

/** The id itself, or with `#2`, `#3` when another printing of the card has it. */
export function freeId(artworks: readonly Artwork[], id: string): string {
  const base = id.replace(/#\d+$/, '');
  const used = new Set(artworks.map((a) => a.artworkId));
  let out = id;
  for (let n = 2; used.has(out); n++) out = `${base}#${n}`;
  return out;
}

/**
 * A card's printings brought up to date from a fresh read of upstream, each one we had keeping its id
 * and its place: saved decks name printings by id, and the first is the card's face everywhere.
 * (Upstream renumbers: in December 2026 ST34-004's bare id went to its Special printing.)
 */
export function mergeArtworks(had: readonly Artwork[], now: readonly Artwork[]): Artwork[] {
  const out = had.map((a) => ({ ...a, imageUrls: { ...a.imageUrls } }));
  const seen = new Set<Artwork>();
  const pair = (n: Artwork, same: (a: Artwork) => boolean) => {
    const a = out.find((x) => !seen.has(x) && same(x));
    if (!a) return false;
    seen.add(a);
    if (n.imageUrls.full && (!a.imageUrls.full || a.source === 'limitless')) {
      a.imageUrls = { ...n.imageUrls };
      a.source = n.source;
    }
    return true;
  };
  const left = now.filter(
    (n) => !(n.imageUrls.full && pair(n, (a) => a.imageUrls.full === n.imageUrls.full)),
  );
  for (const n of left) {
    if (
      pair(
        n,
        (a) =>
          a.artworkId === n.artworkId &&
          a.product === n.product &&
          // A printing first read from Limitless has no label to compare: the id is the match.
          (a.source === 'limitless' || (a.label ?? '') === (n.label ?? '')),
      )
    )
      continue;
    const a = { ...n, artworkId: freeId(out, n.artworkId) };
    out.push(a);
    seen.add(a);
  }
  return out;
}
