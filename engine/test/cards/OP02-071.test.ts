/** OP02-071 Magellan (Leader). */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { dec, don, game, payDon, PLAIN_BLUE, V } from './helpers.ts';

const ID = 'OP02-071';

const start = (extra: object = {}) =>
  game(
    { leader: ID, characters: [V.c3], costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c1], costArea: { active: 5, rested: 0 } },
    extra,
  );
type G = ReturnType<typeof start>;
/** `player`'s Character activates a planted [Activate: Main] that does `action`. */
const plant = (g: G, player: 'p1' | 'p2', action: object) => {
  const card = player === 'p1' ? V.c3 : V.c1;
  g.state = withAbilities(g.state, card, [
    {
      id: 'planted',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: action }],
    } as unknown as Ability,
  ]);
  g.act({ type: 'activate', card: g.find(player, 'characters', card), ability: 'planted' });
  payDon(g);
  while (g.legal().some((a) => a.type === 'pick')) g.act(g.legal().find((a) => a.type === 'pick')!);
};
const power = (g: G) => g.power(g.leader('p1'));

describe('OP02-071 Magellan', () => {
  it('[Your Turn] your DON!! returned to your DON!! deck: this Leader gains +1000 power this turn', () => {
    const g = start();
    expect(power(g)).toBe(5000);
    plant(g, 'p1', { returnDon: { n: 1 } });
    expect(power(g)).toBe(6000);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    g.act({ type: 'endTurn' });
    expect(power(g)).toBe(5000);
  });

  it("QA-OP02 Q57: the opponent's DON!! returned to the opponent's DON!! deck counts", () => {
    const g = start();
    plant(g, 'p1', { returnDon: { n: 1, player: 'opponent' } });
    expect(don(g, 'p2').deck).toBe(6);
    expect(power(g)).toBe(6000);
  });

  it('QA-OP02 Q58: DON!! -2 returns 2 at once: +1000', () => {
    const g = start();
    plant(g, 'p1', { returnDon: { n: 2 } });
    expect(don(g, 'p1').deck).toBe(7);
    expect(power(g)).toBe(6000);
  });

  it('[Once Per Turn]: a second return the same turn gives nothing more', () => {
    const g = start();
    plant(g, 'p1', { returnDon: { n: 1 } });
    plant(g, 'p1', { returnDon: { n: 1, player: 'opponent' } });
    expect(power(g)).toBe(6000);
  });

  it("[Your Turn]: a DON!! returned on the opponent's turn does nothing", () => {
    const g = start({ turn: 4, activePlayer: 'p2' });
    plant(g, 'p2', { returnDon: { n: 1 } });
    plant(g, 'p2', { returnDon: { n: 1, player: 'opponent' } });
    expect(don(g, 'p1').deck).toBe(6);
    expect(power(g)).toBe(5000);
  });
});
