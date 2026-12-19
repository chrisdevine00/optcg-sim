/** P-065 Tony Tony.Chopper. QA-EB01 Q17 (same wording as EB01-045). */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, V } from './helpers.ts';
import { costMod } from './helpers-eb03g2.ts';
import { finishAttack } from './helpers-st37.ts';

const ID = 'P-065';
const start = (zero: boolean) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [ID] },
    { leader: PLAIN_BLUE, characters: [V.c1, V.c2] },
  );
  if (zero) costMod(g, g.find('p2', 'characters', V.c1), -1);
  return g;
};
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const attack = (g: ReturnType<typeof start>) =>
  g.act({ type: 'attack', attacker: me(g), target: g.leader('p2') });

describe('P-065 Tony Tony.Chopper', () => {
  it('[When Attacking] with an opposing cost-0 Character: +2000 power', () => {
    const g = start(true);
    attack(g);
    expect(g.power(me(g))).toBe(6000);
  });

  it('no opposing cost-0 Character: no bonus (a cost-1 Character is not cost 0)', () => {
    const g = start(false);
    attack(g);
    expect(g.power(me(g))).toBe(4000);
  });

  it('your own cost-0 Characters do not count', () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [ID, V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    costMod(g, g.find('p1', 'characters', V.c1), -1);
    attack(g);
    expect(g.power(me(g))).toBe(4000);
  });

  it('lasts until the start of your next turn, and then ends', () => {
    const g = start(true);
    attack(g);
    finishAttack(g);
    g.act({ type: 'endTurn' }); // the opponent's turn
    expect(g.power(me(g))).toBe(6000);
    g.act({ type: 'endTurn' }); // your next turn
    expect(g.power(me(g))).toBe(4000);
  });

  it('QA-EB01 Q17 reading: the bonus is kept when the condition ends after it resolved', () => {
    const g = start(true);
    attack(g);
    costMod(g, g.find('p2', 'characters', V.c1), 5);
    expect(g.power(me(g))).toBe(6000);
  });
});
