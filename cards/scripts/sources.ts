/**
 * Fetching for `cards:update`. optcgapi.com bulk endpoints (ADR 0007), cached in `.cache/cards/` and
 * re-fetched only with `--refresh`; the cache is seeded from Track B's raw responses when present.
 * A product optcgapi does not have yet comes from its Limitless card pages (ADR 0015), cached in
 * `.cache/cards/limitless/`, one request every 1.5 s.
 */
import type { Product } from '../src/release.ts';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  RARITY_CODES,
  limitlessRow,
  limitlessSetIds,
  parseLimitless,
  type LimitlessCard,
} from './limitless.ts';
import { limitlessProductSlugs, parsePrints, type LimitlessPrint } from './limitless-prints.ts';
import type { RawRow } from './normalize.ts';

export const USER_AGENT = 'optcg-sim cards:update (+https://github.com/chrisdevine00/optcg-sim)';
export const API_BASE = 'https://optcgapi.com';
export const IMAGE_BASE = 'https://optcgapi.com/media/static/Card_Images/';
const DELAY_MS = 3000;

export type SourceFile = 'sets' | 'starters' | 'promos' | 'limitless';

export const ENDPOINTS: Record<Exclude<SourceFile, 'limitless'>, { url: string; seed: string }> = {
  sets: { url: `${API_BASE}/api/allSetCards/`, seed: 'optcgapi-allSetCards' },
  starters: { url: `${API_BASE}/api/allSTCards/`, seed: 'optcgapi-allSTCards' },
  // /api/allPromoCards/ returns 404 although documented; this filter returns every promo row.
  promos: { url: `${API_BASE}/api/promos/filtered/?set_id=P`, seed: 'optcgapi-promos-P' },
};

export interface CachedResponse {
  file: SourceFile;
  url: string;
  fetchedAt: string;
  rows: RawRow[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Three attempts, 30 s then 90 s apart: the weekly job should survive a slow or briefly down host. */
async function fetchWithRetry(
  url: string,
  log: (s: string) => void,
  accept = 'application/json',
): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: accept } });
      if (res.ok || attempt === 3 || res.status < 500) return res;
      log(`${url}: HTTP ${res.status}, retrying`);
    } catch (e) {
      if (attempt === 3) throw e;
      log(`${url}: ${e instanceof Error ? e.message : String(e)}, retrying`);
    }
    await sleep(attempt === 1 ? 30_000 : 90_000);
  }
}

/** Loads each endpoint from the cache, seeding or fetching as needed. */
export async function loadSources(opts: {
  cacheDir: string;
  seedDir?: string;
  refresh: boolean;
  log: (s: string) => void;
  /** An endpoint that cannot be read is logged and left out, or read from its cache. */
  tolerant?: boolean;
  onDown?: (what: string) => void;
}): Promise<CachedResponse[]> {
  mkdirSync(opts.cacheDir, { recursive: true });
  const out: CachedResponse[] = [];
  let fetched = 0;
  for (const [file, ep] of Object.entries(ENDPOINTS) as [
    keyof typeof ENDPOINTS,
    (typeof ENDPOINTS)[keyof typeof ENDPOINTS],
  ][]) {
    const body = join(opts.cacheDir, `${file}.json`);
    const meta = join(opts.cacheDir, `${file}.meta.json`);
    if (!opts.refresh && !existsSync(body) && opts.seedDir)
      seed(opts.seedDir, ep.seed, ep.url, body, meta, opts.log);
    if (opts.refresh || !existsSync(body)) {
      if (fetched++ > 0) await sleep(DELAY_MS);
      opts.log(`fetch ${ep.url}`);
      try {
        const res = await fetchWithRetry(ep.url, opts.log);
        if (!res.ok) throw new Error(`${ep.url}: HTTP ${res.status}`);
        const text = await res.text();
        JSON.parse(text); // fail before caching a bad body
        writeFileSync(body, text);
        writeFileSync(
          meta,
          JSON.stringify({ url: ep.url, fetchedAt: new Date().toISOString() }, null, 2),
        );
      } catch (e) {
        if (!opts.tolerant) throw e;
        const what = `${ep.url}: ${e instanceof Error ? e.message : String(e)}`;
        opts.log(`SOURCE DOWN: ${what}`);
        opts.onDown?.(what);
        if (!existsSync(body)) continue;
      }
    }
    const m = JSON.parse(readFileSync(meta, 'utf8')) as { url: string; fetchedAt: string };
    const rows = JSON.parse(readFileSync(body, 'utf8')) as RawRow[];
    if (!Array.isArray(rows)) throw new Error(`${file}: expected an array`);
    out.push({ file, url: m.url, fetchedAt: m.fetchedAt, rows });
  }
  return out;
}

function seed(
  dir: string,
  name: string,
  url: string,
  body: string,
  meta: string,
  log: (s: string) => void,
) {
  const src = join(dir, `${name}.json`);
  if (!existsSync(src)) return;
  const hdr = join(dir, `${name}.hdr`);
  // The response Date header gives the fetch time; otherwise the file time.
  const date = existsSync(hdr)
    ? /^date:\s*(.+)$/im.exec(readFileSync(hdr, 'utf8'))?.[1]
    : undefined;
  const fetchedAt = new Date(date ?? statSync(src).mtime).toISOString();
  writeFileSync(body, readFileSync(src));
  writeFileSync(meta, JSON.stringify({ url, fetchedAt, seededFrom: src }, null, 2));
  log(`seeded ${name} from ${src} (fetched ${fetchedAt})`);
}

export const LIMITLESS_BASE = 'https://onepiece.limitlesstcg.com';
/**
 * Where Limitless card pages take their scans from (the same SAMPLE scan as optcgapi). Used for a product
 * optcgapi lacks, the owner's call of 2026-11-29 (ADR 0015 amendment); the app owns the base URL too.
 */
export const LIMITLESS_IMAGE_BASE =
  'https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/one-piece/';
const LIMITLESS_DELAY_MS = 1500;

export interface LimitlessProduct {
  code: string;
  prefix: string;
  slug: string;
}

/**
 * Products read from Limitless because optcgapi.com does not have them (ADR 0015): the calendar's
 * entries that name a Limitless page. A card optcgapi has (a set or starter row with its number)
 * always comes from optcgapi; its Limitless page is then a cross-check whose differences
 * `cards:update` reports. Remove the name once optcgapi has all of it and the differences are settled.
 */
export const limitlessProducts = (products: readonly Product[]): LimitlessProduct[] =>
  products.flatMap((p) =>
    p.limitless ? [{ code: p.code, prefix: p.code.replace('-', ''), slug: p.limitless }] : [],
  );

export interface LimitlessSource {
  code: string;
  setUrl: string;
  /** Every card number on the set page, with its parsed page and when it was fetched. */
  cards: { id: string; url: string; fetchedAt: string; page: LimitlessCard; row: RawRow }[];
}

/** Reads Limitless pages through the cache, one request every 1.5 s. */
function limitlessReader(opts: { cacheDir: string; refresh: boolean; log: (s: string) => void }): {
  get: (name: string, url: string) => Promise<string>;
  fetchedAt: Record<string, string>;
} {
  const dir = join(opts.cacheDir, 'limitless');
  mkdirSync(dir, { recursive: true });
  const metaFile = join(dir, 'fetched.json');
  const fetchedAt: Record<string, string> = existsSync(metaFile)
    ? (JSON.parse(readFileSync(metaFile, 'utf8')) as Record<string, string>)
    : {};
  let first = true;
  const get = async (name: string, url: string): Promise<string> => {
    const file = join(dir, `${name}.html`);
    if (!opts.refresh && existsSync(file) && fetchedAt[name]) return readFileSync(file, 'utf8');
    if (!first) await sleep(LIMITLESS_DELAY_MS);
    first = false;
    opts.log(`fetch ${url}`);
    const res = await fetchWithRetry(url, opts.log, 'text/html');
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    const text = await res.text();
    writeFileSync(file, text);
    fetchedAt[name] = new Date().toISOString();
    writeFileSync(metaFile, `${JSON.stringify(fetchedAt, null, 2)}\n`);
    return text;
  };
  return { get, fetchedAt };
}

/** Every printing Limitless lists in English, by card number (ADR 0015, amended 2026-12-15). */
export async function loadPrints(opts: {
  cacheDir: string;
  refresh: boolean;
  log: (s: string) => void;
}): Promise<Map<string, LimitlessPrint[]>> {
  const { get } = limitlessReader(opts);
  const slugs = new Set<string>();
  for (const [name, path] of [
    ['index-sets', '/cards'],
    ['index-promos', '/cards/promos'],
  ] as const)
    for (const s of limitlessProductSlugs(await get(name, LIMITLESS_BASE + path))) slugs.add(s);
  const out = new Map<string, LimitlessPrint[]>();
  const seen = new Set<string>();
  for (const slug of slugs) {
    const url = `${LIMITLESS_BASE}/cards/${slug}?unique=prints`;
    for (const p of parsePrints(await get(`prints-${slug}`, url), slug)) {
      if (seen.has(p.image)) continue;
      seen.add(p.image);
      out.set(p.id, [...(out.get(p.id) ?? []), p]);
    }
  }
  if (out.size === 0) throw new Error(`${LIMITLESS_BASE}/cards: no printings listed`);
  return out;
}

/** Card pages read one by one: promo cards no Limitless product covers. */
export async function loadLimitlessCards(
  opts: { cacheDir: string; refresh: boolean; log: (s: string) => void },
  ids: readonly string[],
): Promise<LimitlessSource> {
  const { get, fetchedAt } = limitlessReader(opts);
  const cards: LimitlessSource['cards'] = [];
  for (const id of ids) {
    const url = limitlessCardUrl(id);
    const page = parseLimitless(await get(id, url));
    if (page.id !== id) throw new Error(`${url}: page is for ${page.id}`);
    // On a promo's page that slot can hold the printing's kind ("Alternate Art"): no rarity then.
    const rarity = page.rarity !== null && page.rarity in RARITY_CODES ? page.rarity : null;
    const row = limitlessRow({ ...page, rarity }, 'P');
    cards.push({ id, url, fetchedAt: fetchedAt[id]!, page, row });
  }
  return { code: 'P', setUrl: `${LIMITLESS_BASE}/cards/promos`, cards };
}

/** Loads each Limitless product's set page and card pages from the cache, fetching what is missing. */
export async function loadLimitless(opts: {
  cacheDir: string;
  refresh: boolean;
  log: (s: string) => void;
  products: readonly LimitlessProduct[];
}): Promise<LimitlessSource[]> {
  const { get, fetchedAt } = limitlessReader(opts);
  const out: LimitlessSource[] = [];
  for (const p of opts.products) {
    const setUrl = `${LIMITLESS_BASE}/cards/${p.slug}`;
    const ids = limitlessSetIds(await get(p.slug, setUrl), p.prefix);
    // A product in the calendar before its cards are listed is normal.
    if (ids.length === 0) {
      opts.log(`${p.code}: no cards listed yet at ${setUrl}`);
      continue;
    }
    const cards: LimitlessSource['cards'] = [];
    for (const id of ids) {
      const url = limitlessCardUrl(id);
      const page = parseLimitless(await get(id, url));
      if (page.id !== id) throw new Error(`${url}: page is for ${page.id}`);
      cards.push({ id, url, fetchedAt: fetchedAt[id]!, page, row: limitlessRow(page, p.code) });
    }
    out.push({ code: p.code, setUrl, cards });
  }
  return out;
}

export const limitlessCardUrl = (id: string) => `${LIMITLESS_BASE}/cards/${id}`;

/** The per-card API page for a card number, used as `sourceUrl`. */
export function cardSourceUrl(id: string): string {
  const path = id.startsWith('P-') ? 'promos' : id.startsWith('ST') ? 'decks' : 'sets';
  return `${API_BASE}/api/${path}/card/${id}/`;
}
