/** OP01-085 Mr.3(Galdino). */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play } from './helpers.ts';
import {
  AKP_L,
  BW_L,
  canPick,
  counterVs,
  finishBattle,
  mk,
  OTHER_L,
  useCounter,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-085';
const start = (leader = BW_L) =>
  mk({ leader, hand: [ID] }, { characters: [V.c3, V.c4, V.c5] });
const canAttack = (g: ReturnType<typeof start>, c: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === g.find('p2', 'characters', c));

describe('OP01-085 Mr.3(Galdino)', () => {
  it("[On Play]: with a {Baroque Works} Leader, up to 1 opponent Character with a cost of 4 or less cannot attack until the end of the opponent's next turn", () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c4)).toBe(false);
    expect(canAttack(g, V.c3)).toBe(true);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c4)).toBe(true); // the restriction ended with the opponent's turn
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c3)).toBe(true);
    expect(canAttack(g, V.c4)).toBe(true);
  });

  it('with a Leader that is not {Baroque Works} nothing is restricted', () => {
    for (const leader of [OTHER_L, AKP_L]) {
      const g = start(leader);
      play(g, ID);
      expectDecision(g, 'main', 'p1');
      g.act({ type: 'endTurn' });
      expect(canAttack(g, V.c4)).toBe(true);
    }
  });

  it("QA-OP01 Q66: played on the opponent's turn (here by [Officer Agents]) the restriction ends at the end of that turn", () => {
    const OFFICER = 'OP01-087';
    const g = counterVs({ leader: BW_L, hand: [OFFICER, ID] }, V.c5, { characters: [V.c1] });
    const target = g.find('p2', 'characters', V.c1);
    useCounter(g, OFFICER);
    pick(g, [g.find('p1', 'hand', ID)]);
    pick(g, [target]);
    finishBattle(g);
    const canHit = () =>
      g.legal().some((a) => a.type === 'attack' && a.attacker === target);
    expect(canHit()).toBe(false); // still p2's turn: the restriction holds
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' }); // p2's next turn: it has ended
    expect(canHit()).toBe(true);
  });
});
