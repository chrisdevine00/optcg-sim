/** OP03-045 Carne. */
import { describe, expect, it } from 'vitest';
import { PLAIN_BLUE } from './helpers.ts';
import { ca, deckOf, mk } from './helpers-op03g3.ts';

const ID = 'OP03-045';
const OPP = { turn: 4, activePlayer: 'p2' } as const;
const power = (deck: number, extra: Parameters<typeof mk>[2] = OPP) => {
  const g = mk(
    { characters: [ID], deck: deckOf(deck), costArea: ca(2) },
    { leader: PLAIN_BLUE },
    extra,
  );
  return g.power(g.find('p1', 'characters', ID));
};

describe('OP03-045 Carne', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID], deck: deckOf(20) });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[Opponent's Turn] with 20 or less cards in your deck: +3000 power", () => {
    expect(power(20)).toBe(6000);
    expect(power(1)).toBe(6000);
  });

  it('with 21 or more cards in your deck there is no bonus', () => {
    expect(power(21)).toBe(3000);
  });

  it('on your own turn there is no bonus even with a small deck', () => {
    expect(power(20, {})).toBe(3000);
  });
});
