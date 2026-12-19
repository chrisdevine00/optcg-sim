/** ST10-011 Heat. */
import { describe, expect, it } from 'vitest';
import { dec, PLAIN_PURPLE, V } from './helpers.ts';
import { plantOpponentEffect } from './helpers-rgl-penel.ts';
import {
  attackLeader,
  mk,
  plantOppReturnOnAttack,
  plantReturnDon,
  settleDon,
} from './helpers-st1011g1.ts';

const ID = 'ST10-011';
const returnOne = (g: ReturnType<typeof mk>) => {
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
  settleDon(g);
};
const heat = (g: ReturnType<typeof mk>) => g.power(g.find('p1', 'characters', ID));

describe('ST10-011 Heat', () => {
  it('[Your Turn] [Once Per Turn]: when a DON!! is returned to your DON!! deck, +2000 power', () => {
    const g = mk({ characters: [ID] });
    plantReturnDon(g, PLAIN_PURPLE);
    expect(heat(g)).toBe(4000);
    returnOne(g);
    expect(heat(g)).toBe(6000);
  });

  it('[Once Per Turn]: a second return in the same turn adds nothing', () => {
    const g = mk({ characters: [ID] });
    plantReturnDon(g, PLAIN_PURPLE);
    returnOne(g);
    returnOne(g);
    expect(heat(g)).toBe(6000);
  });

  it("QA-ST10 Q10: a DON!! returned by an opponent's effect counts", () => {
    const g = mk({ characters: [ID, V.c4] });
    plantOppReturnOnAttack(g);
    attackLeader(g, g.find('p1', 'characters', V.c4));
    settleDon(g);
    expect(heat(g)).toBe(6000);
  });

  it("[Your Turn]: a return on the opponent's turn gives nothing", () => {
    const g = mk(
      { characters: [ID], costArea: { active: 3, rested: 0 } },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { returnDon: { n: 1, player: 'opponent' } });
    settleDon(g);
    expect(dec(g)?.kind).toBe('main');
    expect(heat(g)).toBe(4000);
  });

  it('the bonus is not given to other Characters', () => {
    const g = mk({ characters: [ID, V.c3] });
    plantReturnDon(g, PLAIN_PURPLE);
    returnOne(g);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });
});
