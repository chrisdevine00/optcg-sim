/** OP01-020 Hyogoro. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play } from './helpers.ts';
import { activate, canPick, mk, offeredAb, restedCard, V } from './helpers-op01g2.ts';

const ID = 'OP01-020';
const AB = 'activate';
const start = (hyogoro: string | { card: string; rested: boolean } = ID) =>
  mk({ characters: [hyogoro, V.c3] });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP01-020 Hyogoro', () => {
  it('[Activate: Main] rest this Character: your Leader gains +2000 power during this turn', () => {
    const g = start();
    activate(g, me(g), AB);
    expect(g.card(me(g)).rested).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('may give the +2000 to one of your Characters or to Hyogoro himself, never to an opposing card', () => {
    const g = mk({ characters: [ID, V.c3] }, { characters: [V.c1] });
    activate(g, me(g), AB);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, me(g))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(7000);
  });

  it('"up to 1": may choose nobody; Hyogoro stays rested (the cost is paid)', () => {
    const g = start();
    activate(g, me(g), AB);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(me(g)).rested).toBe(true);
  });

  it('QA-OP01 Q15: can be activated the turn it is played', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(offeredAb(g, me(g), AB)).toBe(true);
  });

  it('must not be offered while Hyogoro is rested (the rest cost cannot be paid)', () => {
    const g = start(restedCard(ID));
    expect(offeredAb(g, me(g), AB)).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });
});
