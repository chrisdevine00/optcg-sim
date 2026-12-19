/** OP05-100 Enel: [Rush]; [Once Per Turn] if this Character would leave the field, you may trash 1 card from the top of your Life instead; negated while a [Monkey.D.Luffy] Character is on the field. */
import { describe, expect, it } from 'vitest';
import type { Ability } from '../../../cards/src/dsl.ts';
import { withAbilities } from '../../src/testing.ts';
import { accept, decline, expectDecision, pick, play, V } from './helpers.ts';
import { koByEffect, mk, settle } from './helpers-a09g1.ts';

const ID = 'OP05-100';
const LUFFY = 'ST08-011'; // Monkey.D.Luffy, Character, cost 3
const LAW = 'OP01-047'; // Trafalgar Law (planted [On Play] below)

const start = (p1: object = {}, p2: object = {}) =>
  mk({ characters: [ID], life: [V.c1, V.c2, V.c3], ...p1 }, { characters: [V.c1], ...p2 });

describe('OP05-100 Enel', () => {
  it('instead of leaving the field, trashes the top card of your Life', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    accept(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c2, V.c3]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
  });

  it('"you may": declining lets it leave the field', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('[Once Per Turn]: the second time in a turn it leaves the field', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    accept(g);
    koByEffect(g, 'p1', ID);
    settle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('a [Monkey.D.Luffy] Character on either field negates it', () => {
    const mine = start({ characters: [ID, LUFFY] });
    koByEffect(mine, 'p1', ID);
    expect(mine.zone('p1', 'characters').map((c) => c.card)).toEqual([LUFFY]);
    expect(mine.zone('p1', 'life')).toHaveLength(3);
    const theirs = start({}, { characters: [LUFFY] });
    koByEffect(theirs, 'p1', ID);
    expect(theirs.zone('p1', 'characters')).toHaveLength(0);
  });

  it('with no Life card it cannot be used', () => {
    const g = start({ life: [] });
    koByEffect(g, 'p1', ID);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('your own effects too: the cost of OP01-047 Trafalgar Law that would return Enel is not paid, so Law plays nothing (Q&A OP05 Q42)', () => {
    const g = start({ hand: [LAW, V.c3], characters: [ID], costArea: { active: 5, rested: 0 } });
    // OP01-047 is not scripted yet: plant its [On Play] ("You may return 1 of your Characters to the owner's hand: play a Character cost 3 or less").
    g.state = withAbilities(g.state, LAW, [
      {
        id: 'on-play',
        kind: 'auto',
        when: ['onPlay'],
        cost: [
          {
            move: { from: 'characters', owner: 'you', pick: { exactly: 1 } },
            to: { zone: 'hand' },
          },
        ],
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { cost: { lte: 3 } },
                  pick: { upTo: 1 },
                },
              },
            },
          },
        ],
      } as Ability,
    ]);
    play(g, LAW);
    accept(g);
    pick(g, [g.find('p1', 'characters', ID)]);
    accept(g);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, LAW].sort());
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c3]);
  });

  it('[Rush] is not negated by a [Monkey.D.Luffy] Character (Q&A OP05 Q43)', () => {
    const g = start({ hand: [ID], characters: [LUFFY], costArea: { active: 7, rested: 0 } });
    play(g, ID);
    const enel = g.find('p1', 'characters', ID);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === enel)).toBe(true);
  });
});
