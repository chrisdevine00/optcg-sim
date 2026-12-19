/** OP01-104 Speed: [Trigger] play this card. */
import { describe, expect, it } from 'vitest';
import { expectDecision } from './helpers.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP01-104';

describe('OP01-104 Speed', () => {
  it('[Trigger] play this card: it enters the Character area from the Life area', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).not.toContain(ID);
    expect(g.zone('p1', 'hand').map((c) => c.card)).not.toContain(ID);
  });

  it('declining the [Trigger] adds the card to the hand', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('it has no other ability: nothing else is asked after the play', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'main', 'p2');
  });
});
