/** OP06-097 Negative Hollow. */
import { describe, expect, it } from 'vitest';
import { expectDecision, play, PLAIN_BLUE, V } from './helpers.ts';
import { fill, mk, names } from './helpers-op06g4.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-097';

describe('OP06-097 Negative Hollow', () => {
  it('[Main] trashes 1 card from the opponent hand (chosen by you, blind)', () => {
    const g = mk({ hand: [ID] }, { hand: [V.c1, V.c2, V.c3] });
    play(g, ID);
    expectDecision(g, 'main');
    expect(g.zone('p2', 'hand')).toHaveLength(2);
    expect(g.zone('p2', 'trash')).toHaveLength(1);
    expect(names(g, 'p1', 'trash')).toEqual([ID]);
  });
  it('trashes exactly 1, however big the opponent hand', () => {
    const g = mk({ hand: [ID] }, { hand: fill(7, V.c1) });
    play(g, ID);
    expect(g.zone('p2', 'hand')).toHaveLength(6);
  });
  it('with an empty opponent hand nothing happens (and nothing is asked)', () => {
    const g = mk({ hand: [ID] }, { hand: [] });
    play(g, ID);
    expectDecision(g, 'main');
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });
  it('does not touch your own hand', () => {
    const g = mk({ hand: [ID, V.c1] }, { hand: [V.c2] });
    play(g, ID);
    expect(names(g, 'p1', 'hand')).toEqual([V.c1]);
  });
  it('[Trigger]: activates the [Main] effect (the opponent loses 1 hand card)', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { hand: [V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p2', 'hand')).toHaveLength(1);
    expect(g.zone('p2', 'trash')).toHaveLength(1);
  });
});
