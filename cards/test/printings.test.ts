/** Every English printing (owner, 2026-12-15): the Limitless lists, the merge, and packs that pull alternates. */
import { describe, expect, it } from 'vitest';
import {
  alternateKind,
  openPacks,
  PACKS,
  pullArts,
  type Artwork,
  type Card,
} from '../src/index.ts';
import {
  addPrints,
  alike,
  limitlessProductSlugs,
  mergeArtworks,
  parsePrints,
  type LimitlessPrint,
} from '../scripts/limitless-prints.ts';
import { cardIdOf } from '../scripts/build.ts';
import { blockValue, withPrintings } from '../scripts/update.ts';
import { LIMITLESS_IMAGE_BASE } from '../scripts/sources.ts';
import type { Override } from '../scripts/overrides.ts';
import op18 from '../data/sets/OP-18.json';

const cards = new Map((op18 as unknown as { cards: Card[] }).cards.map((c) => [c.id, c]));
const art = (artworkId: string, product: string, more: Partial<Artwork> = {}): Artwork => ({
  artworkId,
  product,
  imageUrls: { full: `${artworkId}.jpg` },
  source: 'optcgapi',
  rarity: 'C',
  ...more,
});
const print = (suffix: string, product: string, title = ''): LimitlessPrint => ({
  id: 'ST01-012',
  suffix,
  image: `ST01/ST01-012${suffix && `_${suffix}`}_EN.webp`,
  product,
  title,
});
const card = (artworks: Artwork[]): Card => ({
  ...cards.get('OP18-118')!,
  id: 'ST01-012',
  artworks,
});

describe('Limitless product pages', () => {
  it('lists the printings of a product, only with a scan of that card from its own host', () => {
    const tile = (href: string, src: string) =>
      `<a href="/cards/${href}"><img loading="lazy" class="card shadow" src="${src}" width=600></a>`;
    const html = `<title>Tournament Pack Vol.5 – Limitless One Piece</title>
      ${tile('ST01-012?v=4', `${LIMITLESS_IMAGE_BASE}ST01/ST01-012_p4_EN.webp`)}
      ${tile('P-155', `${LIMITLESS_IMAGE_BASE}P/P-155_EN.webp`)}
      ${tile('P-156', `${LIMITLESS_IMAGE_BASE}P/P-001_EN.webp`)}
      ${tile('P-157', 'https://elsewhere.example/P/P-157_EN.webp')}`;
    expect(parsePrints(html, 'tournament-pack-05')).toEqual([
      {
        id: 'ST01-012',
        suffix: 'p4',
        image: 'ST01/ST01-012_p4_EN.webp',
        product: 'P',
        title: 'Tournament Pack Vol.5',
      },
      {
        id: 'P-155',
        suffix: '',
        image: 'P/P-155_EN.webp',
        product: 'P',
        title: 'Tournament Pack Vol.5',
      },
    ]);
    expect(
      limitlessProductSlugs(
        '<a href="/cards/op18-the-dominance-of-god"> <a href="/cards/advanced">',
      ),
    ).toEqual(['op18-the-dominance-of-god']);
  });

  it('adds no more printings than Limitless lists above ours, and gives a scan to one without', () => {
    const c = card([
      art('ST01-012', 'ST-01'),
      art('ST01-012_pr1', 'P', { label: 'CS 2024 Celebration Pack', imageUrls: {} }),
    ]);
    const r = addPrints(c, [
      print('', 'ST-01'),
      print('p6', 'P', 'Championship 2024 Celebration Pack'),
      print('p4', 'P', 'Tournament Pack Vol.5'),
    ]);
    expect(r.imaged).toEqual(['ST01-012_pr1']);
    expect(c.artworks[1]).toMatchObject({
      source: 'limitless',
      imageUrls: { full: 'ST01/ST01-012_p6_EN.webp' },
    });
    expect(r.added.map((a) => [a.artworkId, a.label])).toEqual([
      ['ST01-012_p4', 'Tournament Pack Vol.5'],
    ]);
    // As many as are listed already: nothing is added, whatever the names say.
    expect(addPrints(c, [print('', 'ST-01'), print('p9', 'P', 'Prize Cards')]).added).toEqual([]);
  });

  it('knows one product by two names', () => {
    expect(alike('CS 2024 Event Pack', 'Championship 2024 Event Pack')).toBe(1);
    expect(alike('Tournament Pack Vol. 5', 'Tournament Pack Vol.6')).toBeLessThan(0.6);
  });
});

describe('bringing printings up to date', () => {
  it('keeps every printing its id and place when upstream renumbers (ST34-004, December 2026)', () => {
    const had = [art('ST34-004', 'ST-34', { imageUrls: { full: 'ST34-004.jpg' } })];
    const now = [
      art('ST34-004', 'OP-18', { label: 'SP', imageUrls: { full: 'new.jpg' } }),
      art('ST34-004#2', 'ST-34', { imageUrls: { full: 'ST34-004.jpg' } }),
    ];
    expect(mergeArtworks(had, now).map((a) => [a.artworkId, a.product])).toEqual([
      ['ST34-004', 'ST-34'],
      ['ST34-004#2', 'OP-18'],
    ]);
  });

  it('printings only: a card we had keeps its text and stats; a missing block is filled', () => {
    const old = { ...card([art('ST01-012', 'ST-01')]), block: null };
    const now = { ...old, effectText: 'run-on[On Play]', power: null, block: 1 as const };
    const { cards: out } = withPrintings(
      new Map([[old.id, old]]),
      { cards: new Map([[now.id, now]]), prints: new Map() },
      true,
    );
    expect(out.get(old.id)).toMatchObject({
      effectText: old.effectText,
      power: old.power,
      block: 1,
    });
    expect([blockValue('X'), blockValue('4'), blockValue(null), blockValue('?')]).toEqual([
      'X',
      4,
      null,
      null,
    ]);
  });

  it('printings only: a card an override has verified since the snapshot takes the verified data', () => {
    const had = { ...card([art('ST01-012', 'ST-01')]), verified: false, counter: null };
    const now = { ...had, verified: true, counter: 1000 as const };
    const merged = (a: Card, b: Card) =>
      withPrintings(
        new Map([[a.id, a]]),
        { cards: new Map([[b.id, b]]), prints: new Map() },
        true,
      ).cards.get(a.id);
    expect(merged(had, now)).toMatchObject({ verified: true, counter: 1000 });
    // One that was verified already is left as it is.
    expect(merged({ ...had, verified: true }, now)?.counter).toBeNull();
  });
});

describe('a printing whose upstream file shows another picture', () => {
  const fix = {
    id: 'ST01-012',
    verified: true,
    sources: [],
    artworks: {
      'ST01-012#2': {
        image: 'ST01/ST01-012_p2_EN.webp',
        upstream: 'ST01-012_wrong.jpg',
        source: 'https://onepiece.limitlesstcg.com/cards/ST01-012',
      },
    },
  };
  const upstream = (file = 'ST01-012_wrong.jpg', id = 'ST01-012#2') =>
    card([
      art('ST01-012', 'ST-01'),
      art(id, 'ST-01', { label: 'Manga', imageUrls: { full: file } }),
    ]);
  const run = (had: Card | null, now: Card, o: Override = fix) =>
    withPrintings(
      had && new Map([[had.id, had]]),
      { cards: new Map([[now.id, now]]), prints: new Map(), overrides: new Map([[o.id, o]]) },
      false,
    );
  const right = {
    artworkId: 'ST01-012#2',
    source: 'limitless',
    imageUrls: { full: 'ST01/ST01-012_p2_EN.webp' },
    label: 'Manga',
  };

  it('takes the override, on a first run and on every later one, and is never listed twice', () => {
    const first = run(upstream(), upstream());
    const second = run(first.cards.get('ST01-012')!, upstream());
    // Upstream gives the printing another id: it is still the one we had.
    const third = run(second.cards.get('ST01-012')!, upstream(undefined, 'ST01-012_p7'));
    for (const r of [run(null, upstream()), first, second, third]) {
      expect(r.cards.get('ST01-012')!.artworks).toHaveLength(2);
      expect(r.cards.get('ST01-012')!.artworks[1]).toMatchObject(right);
      expect([r.warnings, r.fatals]).toEqual([[], []]);
    }
  });

  it('fits a printing upstream has no picture of, and warns once upstream has one', () => {
    const { upstream: _, ...bare } = fix.artworks['ST01-012#2'];
    const o = { ...fix, artworks: { 'ST01-012#2': bare } };
    const none = card([
      art('ST01-012', 'ST-01'),
      art('ST01-012#2', 'ST-01', { label: 'Manga', imageUrls: {} }),
    ]);
    const first = run(null, none, o);
    const second = run(first.cards.get('ST01-012')!, none, o);
    for (const r of [first, second]) {
      expect(r.cards.get('ST01-012')!.artworks).toHaveLength(2);
      expect(r.cards.get('ST01-012')!.artworks[1]).toMatchObject(right);
      expect([r.warnings, r.fatals]).toEqual([[], []]);
    }
    const later = run(second.cards.get('ST01-012')!, upstream('new.jpg'), o);
    expect(later.cards.get('ST01-012')!.artworks[1]).toMatchObject(right);
    expect(later.warnings).toEqual([expect.stringContaining('upstream now has new.jpg')]);
  });

  it('keeps the override and warns when upstream names another file', () => {
    const had = run(null, upstream()).cards.get('ST01-012')!;
    const r = run(had, upstream('ST01-012_new.jpg'));
    expect(r.cards.get('ST01-012')!.artworks).toHaveLength(2);
    expect(r.cards.get('ST01-012')!.artworks[1]).toMatchObject(right);
    expect(r.warnings).toEqual([expect.stringMatching(/ST01-012#2.*look at its picture again/)]);
  });

  it('stops the run when the printing does not exist', () => {
    const r = run(null, card([art('ST01-012', 'ST-01')]));
    expect(r.fatals).toEqual([expect.stringMatching(/ST01-012#2.*no such printing/)]);
  });
});

describe('alternate arts in packs', () => {
  const spec = PACKS['OP-18']!;
  let s = 7;
  const draw = (n: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return Math.floor((s / 2 ** 32) * n);
  };
  const kindOf = (id: string, a: string | null) => {
    const c = cards.get(id)!;
    return alternateKind(
      c,
      c.artworks.find((x) => x.artworkId === a),
    );
  };

  it('come at about the rates the pack file cites', () => {
    const boxes = 1500;
    const packs = openPacks(spec, draw, boxes * 24);
    const arts = pullArts(spec, packs, cards, draw);
    const n: Record<string, number> = {};
    packs.forEach((p, i) =>
      p.forEach((id, k) => {
        const kind = kindOf(id, arts[i]![k]!);
        if (kind) n[kind] = (n[kind] ?? 0) + 1;
      }),
    );
    expect(n.alt! / boxes).toBeGreaterThan(1.15);
    expect(n.alt! / boxes).toBeLessThan(1.45);
    expect(n.leader! / boxes).toBeGreaterThan(0.27);
    expect(n.leader! / boxes).toBeLessThan(0.4);
    expect(n.super).toBeGreaterThan(5);
  });

  it('the counts of alternates match the card data', () => {
    const n = { alt: 0, leader: 0 };
    for (const c of cards.values())
      for (const a of c.artworks) {
        const k = a.product === 'OP-18' ? alternateKind(c, a) : null;
        if (k === 'alt' || k === 'leader') n[k]++;
      }
    expect(n).toEqual({
      alt: spec.alternates!.printings.alt,
      leader: spec.alternates!.printings.leader,
    });
  });

  it('what one card came as does not depend on which others are loaded', () => {
    const packs = openPacks(spec, draw, 200);
    const run = (known: ReadonlyMap<string, Card>) => {
      s = 99;
      return pullArts(spec, packs, known, draw);
    };
    const all = run(cards);
    const at = packs
      .flatMap((p, i) => p.map((id, k) => [id, i, k] as const))
      .filter(([, i, k]) => all[i]![k]);
    expect(at.length).toBeGreaterThan(5);
    for (const [id, i, k] of at)
      expect(run(new Map([[id, cards.get(id)!]]))[i]![k]).toBe(all[i]![k]);
  });
});

describe('the card data', () => {
  it('has every OP-18 alternate, Sleeptids three times over, and no printing twice', () => {
    const count = (id: string) => cards.get(id)!.artworks.length;
    expect([count('OP18-118'), count('OP18-119'), count('OP18-060'), count('OP18-093')]).toEqual([
      2, 3, 3, 3,
    ]);
    for (const c of cards.values()) {
      expect(c.artworks[0]!.artworkId).toBe(c.id);
      expect(new Set(c.artworks.map((a) => a.artworkId)).size, c.id).toBe(c.artworks.length);
    }
  });
});

describe('a row upstream filed under another card (Buggy OP09-051_p2 as OP05-067, 2026-12-27)', () => {
  const row = (card_set_id: string, card_image_id: string, set_id: string, card_name: string) =>
    cardIdOf({ card_set_id, card_image_id, set_id, card_name } as Parameters<typeof cardIdOf>[0]);

  it('goes to the card its picture, set and name all give', () => {
    expect(row('OP05-067', 'OP09-051_p2', 'OP-09', 'Buggy (051) (Manga)')).toBe('OP09-051');
  });

  it('stays where upstream put it when any of the three disagrees', () => {
    expect(row('OP05-067', 'OP09-051_p2', 'OP-09', 'Zoro-Juurou (067)')).toBe('OP05-067');
    expect(row('OP05-067', 'OP09-051_p2', 'OP-05', 'Buggy (051) (Manga)')).toBe('OP05-067');
    expect(row('OP05-006', 'EB03_OP05-006_p1', 'EB-03', 'Koala (006)')).toBe('OP05-006');
    expect(row('P-030_r1', 'P-030_r1', 'ST-17', 'Jinbe')).toBe('P-030');
  });

  it('leaves the card a snapshot had it on, and nothing else does', () => {
    const base = card([]);
    const zoro = { ...base, id: 'OP05-067' };
    const buggy = { ...base, id: 'OP09-051' };
    const manga = art('OP09-051_p2', 'OP-09');
    const gone = art('OP05-067_p9', 'OP-05');
    const out = withPrintings(
      new Map([
        [
          zoro.id,
          {
            ...zoro,
            artworks: [
              art('OP05-067', 'OP-05'),
              { ...manga, artworkId: 'OP05-067#OP09-051_p2' },
              gone,
            ],
          },
        ],
        [buggy.id, { ...buggy, artworks: [art('OP09-051', 'OP-09')] }],
      ]),
      {
        cards: new Map([
          [zoro.id, { ...zoro, artworks: [art('OP05-067', 'OP-05')] }],
          [buggy.id, { ...buggy, artworks: [art('OP09-051', 'OP-09'), manga] }],
        ]),
        prints: new Map(),
      },
      true,
    ).cards;
    expect(out.get(zoro.id)!.artworks.map((a) => a.artworkId)).toEqual(['OP05-067', 'OP05-067_p9']);
    expect(out.get(buggy.id)!.artworks.map((a) => a.artworkId)).toEqual([
      'OP09-051',
      'OP09-051_p2',
    ]);
  });
});
