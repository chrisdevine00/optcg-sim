/**
 * Training for one deck and its matchups (owner, 2026-12-04): the plans the guides do not carry
 * (train/plans.ts), the main deck (decks/mainDeck.ts), the by-matchup rows and the drill filters.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Card } from '@optcg/cards';
import { describe, expect, it } from 'vitest';
import { DEFAULT_MAIN } from '../src/decks/mainDeck.ts';
import { trainingDeck } from '../src/decks/training.ts';
import { filterEntries, type DrillEntry } from '../src/drills/session.ts';
import { deckById } from '../src/play/setup/decks.ts';
import type { GameMeta } from '../src/store/types.ts';
import {
  cardIdsIn,
  matchupRows,
  opponentByLeader,
  opponents,
  planSpans,
} from '../src/train/model.ts';
import { EXTRA_PLANS, LIST_NOTES, extraPlan, listNote } from '../src/train/plans.ts';

const dir = fileURLToPath(new URL('../../cards/data/sets/', import.meta.url));
const cards = new Map<string, Card>();
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(dir + f, 'utf8')) as { cards: Card[] }).cards)
    cards.set(c.id, c);

const base = trainingDeck('training:franky-base')!;
const pudding = trainingDeck('training:franky-gp-pudding')!;

describe('the main deck', () => {
  it('starts as the owner’s base Franky list, a deck the app has', () => {
    expect(DEFAULT_MAIN).toBe('training:franky-base');
    expect(deckById(DEFAULT_MAIN)?.leader).toBe('OP18-021');
  });
});

describe('training plans', () => {
  it('every card a plan or a note names is a real card', () => {
    const texts = [
      ...Object.values(EXTRA_PLANS).flatMap((m) => Object.values(m)),
      ...Object.values(LIST_NOTES).flatMap((m) => Object.values(m)),
    ];
    expect(texts.length).toBeGreaterThan(10);
    for (const t of texts) for (const id of cardIdsIn(t)) expect(cards.has(id), id).toBe(true);
  });

  it('notes are written for training decks, against Leaders of the meta', () => {
    for (const [deckId, notes] of Object.entries(LIST_NOTES)) {
      const deck = trainingDeck(deckId);
      expect(deck, deckId).toBeDefined();
      for (const leader of Object.keys(notes))
        expect(opponentByLeader(deck!, leader), `${deckId} against ${leader}`).toBeDefined();
    }
  });

  it('a note never tells a list to use a card it does not run', () => {
    // A note may name the opponent's cards and the cards the list lacks ("No Shanks here"); what it
    // tells the player to use must be in the list. The cards of each list the notes lean on:
    const uses: Record<string, string[]> = {
      'training:franky-base': ['OP18-118', 'OP18-066', 'OP18-034'],
      'training:franky-gp-pudding': ['OP18-118', 'OP07-064', 'EB02-061', 'OP18-077', 'EB02-035'],
    };
    for (const [deckId, ids] of Object.entries(uses)) {
      const mine = new Set(trainingDeck(deckId)!.main.map(([, id]) => id));
      for (const id of ids) expect(mine.has(id), `${deckId} runs ${id}`).toBe(true);
    }
    // And the cards the notes say a list lacks are in fact missing from it.
    for (const id of ['OP17-022', 'OP18-070', 'OP15-035', 'OP08-067']) {
      expect(
        base.main.some(([, c]) => c === id),
        id,
      ).toBe(false);
      expect(
        pudding.main.some(([, c]) => c === id),
        id,
      ).toBe(false);
    }
    expect(pudding.main.some(([, c]) => c === 'OP18-066')).toBe(false);
  });

  it('Franky has a plan against every deck of the meta, the mirror included', () => {
    // The guide's own rows are parsed elsewhere (meta-guides.test.ts); here, the Leaders it lacks.
    const guided = new Set([
      'OP17-039',
      'OP09-062',
      'ST30-001',
      'OP13-004',
      'OP17-058',
      'OP13-001',
      'OP15-058',
      'OP17-079',
      'OP14-041',
      'OP12-061',
      'OP05-098',
      'OP08-098',
      'EB02-010',
    ]);
    for (const o of opponents(base)) {
      if (guided.has(o.leaderId)) continue;
      expect(extraPlan(base.archetypeId, o.leaderId), `${o.name} ${o.leaderId}`).toBeTruthy();
    }
    expect(extraPlan(base.archetypeId, 'OP18-021')).toMatch(/^The mirror\./);
    // The same against the live meta file (the tests above read the pinned copy).
    const live = JSON.parse(
      readFileSync(
        fileURLToPath(new URL('../../docs/research/meta-lists.json', import.meta.url)),
        'utf8',
      ),
    ) as { archetypes: { leaderId: string; name: string }[] };
    for (const a of live.archetypes) {
      if (guided.has(a.leaderId)) continue;
      expect(extraPlan(base.archetypeId, a.leaderId), `${a.name} ${a.leaderId}`).toBeTruthy();
    }
  });

  it('a training plan is shown as our reasoning when the guide has no row', () => {
    const spans = planSpans([], base, 'OP18-021')!;
    expect(spans[0]).toMatchObject({ kind: 'text' });
    expect(spans.at(-1)).toEqual({ kind: 'inference' });
    expect(planSpans([], base, 'XX00-000')).toBeUndefined();
    expect(listNote('training:franky-base', 'OP13-004')).toMatch(/^No Shanks here\./);
    expect(listNote('training:luffy-gp', 'OP13-004')).toBeUndefined();
  });
});

describe('the record by matchup', () => {
  const game = (opponentArchetype: string, result: GameMeta['result'], tags: string[] = []) => ({
    meta: {
      result,
      me: 'p1',
      myLeader: 'Franky',
      opponentLeader: '',
      tier: 'pirate',
      deckName: 'Franky · Standard',
      myDeck: 'training:franky-base',
      opponentArchetype,
      turns: 9,
      endedAt: 1,
      tags,
      versions: { engine: '', cards: '', scripts: '' },
    } as GameMeta,
  });

  it('counts this deck’s games by opposing deck, most played first, rewound games left out', () => {
    const rows = matchupRows(
      [
        game('OP17-058-kaido', 'won'),
        game('OP17-039-rocks', 'lost'),
        game('OP17-039-rocks', 'won'),
        game('OP17-039-rocks', 'won', ['rewound']),
      ],
      'training:franky-base',
    );
    expect(rows.map((r) => [r.leaderId, r.rec.won, r.rec.lost])).toEqual([
      ['OP17-039', 1, 1],
      ['OP17-058', 1, 0],
    ]);
    expect(matchupRows([game('OP17-058-kaido', 'won')], 'training:franky-gp')).toEqual([]);
  });
});

describe('drill filters', () => {
  const board = (theirs: string | null) =>
    ({
      item: { drill: 'counter', mine: 'OP18-021', theirs, first: true },
    }) as unknown as DrillEntry;
  const hand = {
    item: { drill: 'mulligan', archetypeId: 'OP18-021-franky' },
  } as unknown as DrillEntry;
  const arch = () => 'OP18-021-franky';

  it('`vs` keeps a board item against that Leader and every mulligan item', () => {
    const all = [board('OP17-039'), board('OP17-058'), board(null), hand];
    expect(filterEntries(all, { vs: 'OP17-039' }, arch)).toEqual([all[0], hand]);
    expect(filterEntries(all, {}, arch)).toHaveLength(4);
  });
});
