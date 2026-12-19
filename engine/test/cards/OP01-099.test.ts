/** OP01-099 Kurozumi Semimaru. */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { endCounter, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP01-099';
const HIGU = 'OP01-100'; // {Kurozumi Clan}, 3000
const has = (g: TestGame, p: 'p1' | 'p2', card: string) =>
  g.zone(p, 'characters').some((c) => c.card === card);

/** p2 (turn 4) attacks p1's rested `target` with a 9000 Character; no block, no counter. */
function p2Hits(
  p1chars: PlayerSpec['characters'],
  target: string,
  p2chars: PlayerSpec['characters'] = [],
) {
  const g = game(
    { leader: PLAIN_PURPLE, characters: p1chars },
    { leader: PLAIN_BLUE, characters: [V.c7, ...(p2chars ?? [])] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', target),
  });
  g.act({ type: 'block', blocker: null });
  endCounter(g);
  return g;
}

/** p1 (turn 3) attacks p2's rested `target` with a 9000 Character. */
function p1Hits(
  p1chars: PlayerSpec['characters'],
  target: string,
  p2chars: PlayerSpec['characters'],
) {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c7, ...(p1chars ?? [])] },
    { leader: PLAIN_BLUE, characters: p2chars },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', V.c7),
    target: g.find('p2', 'characters', target),
  });
  g.act({ type: 'block', blocker: null });
  endCounter(g);
  return g;
}

describe('OP01-099 Kurozumi Semimaru', () => {
  it('your {Kurozumi Clan} Character survives a battle it loses', () => {
    const g = p2Hits([ID, { card: HIGU, rested: true }], HIGU);
    expect(has(g, 'p1', HIGU)).toBe(true);
  });

  it("control: without Semimaru the same Character is K.O.'d", () => {
    const g = p2Hits([{ card: HIGU, rested: true }], HIGU);
    expect(has(g, 'p1', HIGU)).toBe(false);
  });

  it('Semimaru himself is not protected ("other than your [Kurozumi Semimaru]")', () => {
    const g = p2Hits([{ card: ID, rested: true }], ID);
    expect(has(g, 'p1', ID)).toBe(false);
  });

  it('a Character of another type is not protected', () => {
    const g = p2Hits([ID, { card: V.c1, rested: true }], V.c1);
    expect(has(g, 'p1', V.c1)).toBe(false);
  });

  it("the opponent's {Kurozumi Clan} Characters are protected too (the text says 'your' only of Semimaru)", () => {
    const g = p1Hits([ID], HIGU, [{ card: HIGU, rested: true }]);
    expect(has(g, 'p2', HIGU)).toBe(true);
  });

  it("an opposing [Kurozumi Semimaru] is protected by yours (only 'your' Semimaru is excluded)", () => {
    const g = p1Hits([ID], ID, [{ card: ID, rested: true }]);
    expect(has(g, 'p2', ID)).toBe(true);
  });

  it('it only stops K.O.s in battle: an effect K.O. still works', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID, HIGU] },
      { leader: PLAIN_BLUE, characters: [V.c1] },
    );
    koBy(g, 'p1', HIGU, 'p2');
    expect(has(g, 'p1', HIGU)).toBe(false);
  });

  it('once Semimaru leaves the field the protection ends', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID, { card: HIGU, rested: true }] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', HIGU),
    });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    expect(has(g, 'p1', HIGU)).toBe(false);
  });
});
