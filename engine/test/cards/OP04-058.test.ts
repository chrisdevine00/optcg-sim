/** OP04-058 Crocodile (Leader). */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  addMost,
  don,
  dec,
  expectDecision,
  game,
  payDon,
  PLAIN_BLUE,
  V,
} from './helpers.ts';
import { finishBattle } from './helpers-w4sb.ts';

const ID = 'OP04-058';
const A = V.c3; // p1's Character carrying the planted ability
const OPP = V.c4; // p2's attacker
const ca = { active: 4, rested: 0 };

/** p2 attacks p1's Leader; p1's Character [A] has `ability`. Stops at the first decision. */
function oppTurn(ability: object, p2ability?: object) {
  const g = game(
    { leader: ID, characters: [A], costArea: ca },
    { leader: PLAIN_BLUE, characters: [OPP], costArea: ca },
    { turn: 4, activePlayer: 'p2' },
  );
  g.state = withAbilities(g.state, A, [{ id: 'k', ...ability } as unknown as Ability]);
  if (p2ability)
    g.state = withAbilities(g.state, OPP, [{ id: 'k2', ...p2ability } as unknown as Ability]);
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', OPP), target: g.leader('p1') });
  return g;
}
const ret = {
  kind: 'auto',
  when: ['onOpponentAttack'],
  effect: [{ do: { returnDon: { n: 1 } } }],
};

describe('OP04-058 Crocodile', () => {
  it("[Opponent's Turn]: a DON!! of yours returned to the DON!! deck by your effect adds 1 DON!! as active", () => {
    const g = oppTurn(ret);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0, deck: 6 }); // 4 - 1 + 1
  });

  it('R4: a DON!! -N cost counts as returned by your effect (QA-OP04 Q39 family)', () => {
    const g = oppTurn({
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [{ donMinus: 1 }],
      effect: [{ do: { draw: 1 } }],
    });
    accept(g);
    payDon(g);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, deck: 6 });
  });

  it('"up to 1": may add none', () => {
    const g = oppTurn(ret);
    g.act({ type: 'pick', choice: { option: '0' } });
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('[Once Per Turn]: a second return in the same opponent turn adds nothing', () => {
    const g = oppTurn({
      ...ret,
      when: ['onOpponentAttack'],
      effect: [{ do: { returnDon: { n: 1 } } }, { do: { returnDon: { n: 1 } } }],
    });
    addMost(g);
    if (dec(g)?.kind === 'choose') addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('not on your own turn', () => {
    const g = game(
      { leader: ID, characters: [A], costArea: ca },
      { leader: PLAIN_BLUE, characters: [OPP] },
    );
    g.state = withAbilities(g.state, A, [
      {
        id: 'k',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { returnDon: { n: 1 } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', A), ability: 'k' });
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('an effect of the opponent returning your DON!! does not count (it is not your effect)', () => {
    const g = oppTurn(
      { kind: 'auto', when: ['onOpponentAttack'], effect: [{ do: { draw: 0 } }] },
      {
        kind: 'auto',
        when: ['whenAttacking'],
        effect: [{ do: { returnDon: { n: 1, player: 'opponent' } } }],
      },
    );
    expect(dec(g)?.kind).not.toBe('choose');
    finishBattle(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('QA-OP04 Q39: with a [Trigger] "DON!! -1: Play this card" the controller orders the Crocodile effect and the [On Play]', () => {
    const SUNDAY = 'OP12-075'; // [Trigger] DON!! -1: Play this card; [On Play] K.O. a cost 3 or less
    const g = game(
      { leader: ID, life: [SUNDAY, V.c1, V.c1], costArea: ca },
      { leader: PLAIN_BLUE, characters: [OPP, V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', OPP), target: g.leader('p1') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    const d = expectDecision(g, 'order', 'p1');
    expect(d.options!.map((o) => o.id.split('#')[1]).sort()).toEqual(['don-returned', 'on-play']);
    g.act(g.legal().find((a) => a.type === 'order' && a.first.endsWith('#don-returned'))!);
    addMost(g);
    expect(don(g, 'p1').active).toBe(4); // 4 - 1 (the cost) + 1 (Crocodile)
  });
});
