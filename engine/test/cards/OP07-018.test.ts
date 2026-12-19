/** OP07-018 KEEP OUT (Event, cost 1). */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, game, pick, PLAIN_BLUE, takeDamage, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { triggerGame } from './helpers-op13g2.ts';

const ID = 'OP07-018';
/** OP05-012 Hack: Red vanilla {Fish-Man}{Revolutionary Army}, cost 3, 5000 (the card of QA-OP07 Q5). */
const HACK = 'OP05-012';
/** OP02-060: Blue vanilla, not {Revolutionary Army}. */
const OTHER = 'OP02-060';

type G = ReturnType<typeof game>;
const hack = (g: G) => g.find('p1', 'characters', HACK);
const endTurn = (g: G, next: 'p1' | 'p2') => {
  g.act({ type: 'endTurn' });
  expect(dec(g)).toMatchObject({ kind: 'main', player: next });
};

describe('OP07-018 KEEP OUT', () => {
  const battle = () =>
    counterStep({
      leader: PLAIN_BLUE,
      hand: [ID],
      characters: [HACK, OTHER],
      costArea: { active: 2, rested: 0 },
    });

  it('[Counter]: only a {Revolutionary Army} Character can be chosen (not the Leader, not another type)', () => {
    const g = battle();
    useCounter(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    expect(canPick(g, hack(g))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', OTHER))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('[Counter] on the opponent’s turn: +2000 through your next turn, gone after its End Phase (QA-OP07 Q5)', () => {
    const g = battle();
    useCounter(g, ID);
    pick(g, [hack(g)]);
    expect(g.power(hack(g))).toBe(7000);
    endCounter(g);
    takeDamage(g);
    expect(g.power(hack(g))).toBe(7000);
    endTurn(g, 'p1'); // turn 5: your next turn
    expect(g.power(hack(g))).toBe(7000);
    endTurn(g, 'p2'); // turn 6
    expect(g.power(hack(g))).toBe(5000);
  });

  it('[Trigger]: activates the [Counter] effect; the +2000 also lasts through your next turn', () => {
    const g = triggerGame(ID, { characters: [HACK] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [hack(g)]);
    expect(g.power(hack(g))).toBe(7000);
    // The attack ends and p2's turn continues.
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    endTurn(g, 'p1');
    expect(g.power(hack(g))).toBe(7000);
    endTurn(g, 'p2');
    expect(g.power(hack(g))).toBe(5000);
  });

  it('"up to 1": with no {Revolutionary Army} Character it resolves with no choice', () => {
    const g = counterStep({
      leader: PLAIN_BLUE,
      hand: [ID],
      characters: [OTHER],
      costArea: { active: 2, rested: 0 },
    });
    useCounter(g, ID);
    expect(dec(g)?.kind).toBe('counter');
    expect(g.power(g.find('p1', 'characters', OTHER))).toBe(3000);
  });

  it('has no [Main]: it cannot be played in the Main Phase', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [ID], characters: [HACK], costArea: { active: 2, rested: 0 } },
      { leader: 'ST04-001', characters: [V.c2] },
    );
    expect(g.legal().some((a) => a.type === 'playCard' || a.type === 'activate')).toBe(false);
  });
});
