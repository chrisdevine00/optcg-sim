/**
 * Review m6b-OP-01 probes (docs/reviews/m6b-OP-01.md): the six open items and the findings. Each
 * test states the reading the review settled on; none changes a script. The two `it.fails` record
 * card-data findings (R1, R2) and flip to plain `it` once the data is fixed.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Card } from '@optcg/cards';
import { projectEvents } from '@optcg/engine';
import {
  accept,
  dec,
  don,
  endCounter,
  expectDecision,
  game,
  hand,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  V,
} from '../helpers.ts';
import { counterStep, useCounter } from '../helpers-op08g2.ts';
import { mk } from '../helpers-op01g4.ts';

const op01 = (
  JSON.parse(
    readFileSync(new URL('../../../../cards/data/sets/OP-01.json', import.meta.url), 'utf8'),
  ) as { cards: Card[] }
).cards;
const card = (id: string) => op01.find((c) => c.id === id)!;

describe('review OP-01: card data against the official card list (series 569101)', () => {
  // R1: the official list and Limitless read "Play up to 1 {Baroque Works} type Character card";
  // cards/data (optcgapi) drops "Character" and the script allows a Stage.
  it.fails('OP01-087 Officer Agents plays a {Baroque Works} type Character card', () => {
    expect(card('OP01-087').effectText).toContain('type Character card');
  });

  // R2: the official list and Limitless give Inuarashi Minks/Land of Wano/The Akazaya Nine only.
  it.fails('OP01-034 Inuarashi has no {Former Whitebeard Pirates} type', () => {
    expect(card('OP01-034').types).not.toContain('Former Whitebeard Pirates');
  });

  it('the quoted "Baroque Works" type is printed {Baroque Works} on the official list', () => {
    // The official text uses braces (CR 2-4-3: the exact type), so `type` is right and
    // {Former Baroque Works} does not count; the quotes in cards/data are the old print.
    for (const id of ['OP01-079', 'OP01-083', 'OP01-084', 'OP01-085', 'OP01-087', 'OP01-090'])
      expect(card(id).effectText).toContain('"Baroque Works" type');
  });
});

describe('review OP-01: OP01-118 Ulti-Mortar, DON!! −2 against the DON!! left after its cost', () => {
  const ID = 'OP01-118';
  const start = (costArea: { active: number; rested: number }) =>
    counterStep({ hand: [ID], deck: [V.c1, V.c2, V.c3], costArea });

  it('1 DON!! on the field after the cost: "yes" is not legal, no boost and no draw', () => {
    const g = start({ active: 1, rested: 0 });
    useCounter(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('exactly 2 DON!! on the field after the cost (one rested by it): payable, +2000 and a draw', () => {
    const g = start({ active: 2, rested: 0 });
    useCounter(g, ID);
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(true);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 0 });
  });

  it('1 active and 1 rested DON!!: the active one pays the Event, both then pay the DON!! −2', () => {
    const g = start({ active: 1, rested: 1 });
    useCounter(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(true);
  });
});

describe('review OP-01: OP01-093 Ulti, the "up to 1" DON!! add after the (1)', () => {
  const ID = 'OP01-093';

  it('the add is a real choice: 0 leaves the DON!! deck as it was (QA-OP01 Q91 reads "up to" so)', () => {
    const g = mk({ hand: [ID], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    accept(g);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options!.length).toBe(2);
    g.act({ type: 'pick', choice: { option: d.options!.at(-1)!.id } });
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 3, deck: 4 });
    expectDecision(g, 'main', 'p1');
  });
});

describe('review OP-01: OP01-099 Kurozumi Semimaru protects both players {Kurozumi Clan}', () => {
  it("the opponent's Semimaru protects your {Kurozumi Clan} Character too (literal reading)", () => {
    const HIGU = 'OP01-100';
    const hit = (withSemimaru: boolean) => {
      const g = game(
        { leader: PLAIN_PURPLE, characters: [{ card: HIGU, rested: true }] },
        { leader: PLAIN_BLUE, characters: [V.c7, ...(withSemimaru ? ['OP01-099'] : [])] },
        { turn: 4, activePlayer: 'p2' },
      );
      g.act({
        type: 'attack',
        attacker: g.find('p2', 'characters', V.c7),
        target: g.find('p1', 'characters', HIGU),
      });
      if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
      endCounter(g);
      return g.zone('p1', 'characters').some((c) => c.card === HIGU);
    };
    expect(hit(true)).toBe(true);
    expect(hit(false)).toBe(false);
  });
});

describe('review OP-01: G2, the revealed cards and nothing else', () => {
  it('Bao Huang: each player sees the same two CardRevealed events and no other p2 hand card', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP01-105'], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE, hand: [V.c1, V.c2, V.c3, V.c4, V.c5] },
    );
    const n = g.events.length;
    play(g, 'OP01-105');
    const shownTo = (p: 'p1' | 'p2') =>
      projectEvents(g.events.slice(n), p).flatMap((e) =>
        e.type === 'CardRevealed' && e.reason !== 'play' ? [e.card as string] : [],
      );
    expect(shownTo('p1')).toHaveLength(2);
    expect(shownTo('p2')).toEqual(shownTo('p1'));
    // No other event names a card of p2's hand for p1.
    const p2Hand = new Set(g.zone('p2', 'hand').map((c) => c.card));
    const named = projectEvents(g.events.slice(n), 'p1').flatMap((e) =>
      'card' in e && typeof e.card === 'string' && p2Hand.has(e.card) ? [e.card] : [],
    );
    expect(named.sort()).toEqual(shownTo('p1').sort());
  });
});

describe('review OP-01: OP07-083 control with the real OP01-104 [Trigger] (R4)', () => {
  it('a Life card with a scripted [Trigger] is offered to its owner when damage is dealt', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [V.c7] },
      { leader: PLAIN_BLUE, life: ['OP01-104', V.c1, V.c1] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
  });
});
