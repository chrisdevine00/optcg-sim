/** OP06-068 Vinsmoke Reiju (cost 2). */
import { describe, expect, it } from 'vitest';
import { dec, don, none, pick, times } from './helpers.ts';
import { activate, canPick, dn, mk, mkGerma, V } from './helpers-op06g3.ts';
import { withAbilities } from '../../src/testing.ts';
import type { Ability } from '@optcg/cards';

const ID = 'OP06-068';
const AB = 'swap';
const REIJU4_PLAIN = 'OP11-047'; // [Vinsmoke Reiju] cost 4 with an [On Play] needing a {The Vinsmoke Family} Leader
const REIJU4 = 'OP06-069'; // cost 4, [On Play] draw 2
const start = (p1: object = {}, p2: object = {}) => mkGerma({ characters: [ID], ...p1 }, p2);

describe('OP06-068 Vinsmoke Reiju', () => {
  it('[Activate: Main] DON!! -1, trash this: with a {GERMA 66} Leader plays [Vinsmoke Reiju] with a cost of 4 from the hand', () => {
    const g = start({ hand: [REIJU4, V.c4], costArea: dn(6) });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(don(g, 'p1').deck).toBe(5);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'hand', REIJU4)]);
    expect(g.find('p1', 'characters', REIJU4)).toBeTruthy();
    expect(g.find('p1', 'trash', ID)).toBeTruthy();
  });

  it('plays it from the trash too (the cost-2 Reiju just trashed is not a candidate)', () => {
    const g = start({ trash: [REIJU4_PLAIN], hand: [] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false);
    pick(g, [g.find('p1', 'trash', REIJU4_PLAIN)]);
    expect(g.find('p1', 'characters', REIJU4_PLAIN)).toBeTruthy();
  });

  it('QA-OP06 Q60: the [On Play] of the Reiju played draws 2, and the DON!! returned as the cost is a return a Leader watcher sees', () => {
    // OP06-042's [Your Turn] [Once Per Turn] "when a DON!! card on your field is returned: draw 1", planted on the Leader.
    const g = start(
      { hand: times(5, V.c1), trash: [REIJU4], costArea: dn(5) },
      { costArea: dn(5) },
    );
    g.state = withAbilities(g.state, 'OP06-042', [
      {
        id: 'watch',
        kind: 'auto',
        when: [{ event: 'donReturned', owner: 'you' }],
        oncePerTurn: true,
        conditions: [{ yourTurn: true }],
        effect: [{ do: { draw: 1 } }],
      },
    ] as unknown as Ability[]);
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.find('p1', 'trash', REIJU4)]);
    g.act(g.legal().find((x) => x.type === 'order' && String(x.first).endsWith('#on-play'))!);
    expect(g.zone('p1', 'hand')).toHaveLength(8);
  });

  it('with another Leader the costs are paid and nothing is played', () => {
    const g = mk({ characters: [ID], hand: [REIJU4_PLAIN] }, {});
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(dec(g)?.kind).toBe('main');
    expect(g.find('p1', 'trash', ID)).toBeTruthy();
    expect(g.find('p1', 'hand', REIJU4_PLAIN)).toBeTruthy();
  });

  it('"up to 1": may play nothing', () => {
    const g = start({ hand: [REIJU4_PLAIN] });
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.find('p1', 'hand', REIJU4_PLAIN)).toBeTruthy();
  });
});
