/**
 * OP02-031 Kouzuki Toki (Green Character, cost 1, 0 power, Counter +1000, {Land of Wano}/
 * {Kouzuki Clan}).
 * "If you have a [Kouzuki Oden] Character, this Character gains [Blocker]."
 * Q&A: a Character such as [OP02-042 Yamato], whose name is also treated as [Kouzuki Oden], makes
 * Toki gain [Blocker] (Q29).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  playFromHand,
  blockers,
  finishBattle,
  GR,
  LD2,
  N,
  pos,
  rested,
} from './helpers-op02-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const T = 'OP02-031';
const ODEN = 'OP02-030';

/** p2 attacks p1's Leader with a 7000 Character; stops at p1's block decision. */
function underAttack(p1: object, p2: object = {}) {
  const g = pos(p1, { characters: [N.c5], ...p2 }, 'p2');
  attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
  return g;
}
const blockerCards = (g: TestGame) => blockers(g).map((b) => g.card(b).card);

describe('OP02-031 Kouzuki Toki', () => {
  it('with a [Kouzuki Oden] Character you control, Toki can block', () => {
    const g = underAttack({ characters: [T, ODEN] });
    expect(blockerCards(g)).toContain(T);
  });

  it('without a [Kouzuki Oden] Character, Toki cannot block', () => {
    const g = underAttack({ characters: [T, N.c3] });
    expect(blockerCards(g)).not.toContain(T);
  });

  it('Q29: [Yamato] (name also treated as [Kouzuki Oden]) gives Toki [Blocker]', () => {
    const g = underAttack({ characters: [T, GR.yamato4] });
    expect(blockerCards(g)).toContain(T);
  });

  it('a [Kouzuki Oden] Leader is not a Character: no [Blocker]', () => {
    const g = underAttack({ leader: LD2.odenLeader, characters: [T] });
    expect(blockerCards(g)).toEqual([]);
  });

  it('"you have": an opponent [Kouzuki Oden] Character does not give Toki [Blocker]', () => {
    const g = underAttack({ characters: [T] }, { characters: [N.c5, ODEN] });
    expect(blockerCards(g)).not.toContain(T);
  });

  it('a rested [Kouzuki Oden] still counts: Toki (active) can block', () => {
    const g = underAttack({ characters: [T, rested(ODEN)] });
    expect(blockerCards(g)).toContain(T);
  });

  it('the Blocker needs Toki to be active: a rested Toki cannot block', () => {
    const g = underAttack({ characters: [rested(T), ODEN] });
    expect(blockerCards(g)).not.toContain(T);
  });

  it('blocking with Toki makes it the target and it loses to a 7000 attacker (0 power)', () => {
    const g = underAttack({ characters: [T, ODEN] });
    g.act({ type: 'block', blocker: at(g, 'p1', 'characters', T), player: 'p1' });
    finishBattle(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ODEN]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the Blocker is not permanent: when the only [Kouzuki Oden] Character is K.O.ed, Toki cannot block any more', () => {
    const g = pos(
      { characters: [T, rested(GR.yamato4)] },
      { hand: ['OP02-046'], characters: [N.c5] },
      'p2',
    );
    playFromHand(g, 'OP02-046');
    choose(g, [at(g, 'p1', 'characters', GR.yamato4)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([T]);
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    expect(blockerCards(g)).not.toContain(T);
  });
});
