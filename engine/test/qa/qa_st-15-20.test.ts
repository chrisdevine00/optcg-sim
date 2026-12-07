/** Bandai Q&A audit: ST-15 to ST-20. */
import { describe, expect, it } from 'vitest';
import {
  dec,
  expectDecision,
  game,
  hand,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from '../cards/helpers.ts';
import { mk, WHITEBEARD_LEADER } from '../cards/helpers-prbst.ts';
import { MUSIC, NOT_MUSIC } from '../cards/helpers-w6c2.ts';
import { cheapen, NAVY_LEADER, activateAb } from '../cards/helpers-st1821.ts';

describe('ST15-004 Thatch', () => {
  it('Q1: with no Life cards it can still be played, and the -2000 still applies (no Life card is added)', () => {
    const g = mk(
      { leader: WHITEBEARD_LEADER, hand: ['ST15-004'], life: [] },
      { characters: [V.c3] },
    );
    expect(
      g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', 'ST15-004'), player: 'p1' }),
    ).toBe(true);
    play(g, 'ST15-004');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it('Q2: skipping the -2000 does not let me skip adding the Life card to my hand', () => {
    const g = mk({ leader: WHITEBEARD_LEADER, hand: ['ST15-004'] }, { characters: [V.c3] });
    play(g, 'ST15-004');
    g.act({ type: 'done' });
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(dec(g)?.kind).toBe('main');
  });
});

describe('ST16-002 Gordon', () => {
  it('Q3: the +1000 per trashed card goes to one Leader or Character, not 1000 each to two Characters', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: ['ST16-002', V.c1],
        hand: [MUSIC, MUSIC, NOT_MUSIC],
      },
      { leader: PLAIN_BLUE, characters: [V.c5] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    pick(g, [g.find('p1', 'hand', MUSIC, 0), g.find('p1', 'hand', MUSIC, 1)]);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(1);
    pick(g, [g.find('p1', 'characters', 'ST16-002')]);
    expect(g.power(g.find('p1', 'characters', 'ST16-002'))).toBe(2000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });
});

describe('ST19-003 Tashigi', () => {
  it('Q9: a Character trashed by its [Activate: Main] was not K.O.d, so its [On K.O.] does not activate', () => {
    // EB05-045 Ms. Monday: [On K.O.] look at 3 cards from the top of the deck.
    const g = mk({ leader: NAVY_LEADER, hand: ['ST19-003'] }, { characters: ['EB05-045'] });
    play(g, 'ST19-003');
    cheapen(g, g.find('p2', 'characters', 'EB05-045'), 2);
    const deckBefore = g.zone('p2', 'deck').length;
    activateAb(g, g.find('p1', 'characters', 'ST19-003'), 'activate');
    pick(g, [g.find('p2', 'characters', 'EB05-045')]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual(['EB05-045']);
    expect(g.zone('p2', 'deck')).toHaveLength(deckBefore);
    expect(g.eventsOfType('KO')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it('Q10: the cost-0 trash works with a Leader that is not [Smoker]', () => {
    const g = mk({ leader: NAVY_LEADER, hand: ['ST19-003'] }, { characters: [V.c1] });
    play(g, 'ST19-003');
    cheapen(g, g.find('p2', 'characters', V.c1), 1);
    activateAb(g, g.find('p1', 'characters', 'ST19-003'), 'activate');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
