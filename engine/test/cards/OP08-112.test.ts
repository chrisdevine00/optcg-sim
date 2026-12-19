/** OP08-112 S-Snake. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, mk, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-112';
const LUFFY = 'OP01-024'; // [Monkey.D.Luffy], cost 2
const canAttack = (g: ReturnType<typeof mk>, card: string) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p2', 'characters', card),
    target: g.leader('p1'),
    player: 'p2',
  });

describe('OP08-112 S-Snake', () => {
  it("[On Play]: up to 1 opponent Character with cost 6 or less other than [Monkey.D.Luffy] cannot attack until the end of your opponent's next turn", () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4, V.c5] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c4)).toBe(false);
    expect(canAttack(g, V.c5)).toBe(true);
    g.act({ type: 'endTurn' }); // my turn
    g.act({ type: 'endTurn' }); // the opponent's next turn: it is free again
    expect(canAttack(g, V.c4)).toBe(true);
  });

  it('[Monkey.D.Luffy] and cost 7 Characters are not candidates', () => {
    const g = mk({ hand: [ID] }, { characters: [LUFFY, V.c7, V.c6] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', LUFFY))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true); // boundary: cost 6
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    none(g);
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c4)).toBe(true);
  });

  it('a Character the opponent plays later is not affected (the target is fixed when it resolves)', () => {
    const g = mk(
      { hand: [ID] },
      { characters: [V.c4], hand: [V.c3], costArea: { active: 5, rested: 0 } },
    );
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'playCard', card: g.find('p2', 'hand', V.c3) });
    expect(canAttack(g, V.c4)).toBe(false);
  });

  it('[Trigger]: activates its [On Play] effect', () => {
    const g = triggerGame(ID, {}, [V.c4]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.isLegal({ type: 'endTurn', player: 'p2' })).toBe(true);
  });
});
