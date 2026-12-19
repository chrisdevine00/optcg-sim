/** OP07-099 Usopp (Character, cost 1; its only text is a [Trigger]). */
import { describe, expect, it } from 'vitest';
import { dec, game, none, pick, PLAIN_BLUE, PURPLE } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { triggerGame } from './helpers-op13g2.ts';

const ID = 'OP07-099';
/** OP07-108: Yellow vanilla {Egghead} Character, cost 4, 6000. */
const EGGHEAD = 'OP07-108';
/** OP02-060: Blue vanilla, not {Egghead}. */
const OTHER = 'OP02-060';
/** ST29-001: a {Egghead} Leader, 5000, whose only effect is [When Attacking] (inert while defending). */
const EGG_LEADER = 'ST29-001';

type G = ReturnType<typeof game>;
const endTurn = (g: G, next: 'p1' | 'p2') => {
  g.act({ type: 'endTurn' });
  expect(dec(g)).toMatchObject({ kind: 'main', player: next });
};

describe('OP07-099 Usopp', () => {
  it('[Trigger]: an {Egghead} Leader or Character may be chosen; another type may not', () => {
    const g = triggerGame(ID, { leader: EGG_LEADER, characters: [EGGHEAD, OTHER] });
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', EGGHEAD))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', OTHER))).toBe(false);
  });

  it('[Trigger] at damage: +2000 through your next turn, gone after its End Phase', () => {
    const g = triggerGame(ID, { leader: EGG_LEADER, characters: [EGGHEAD] });
    g.act({ type: 'trigger', activate: true });
    const egg = g.find('p1', 'characters', EGGHEAD);
    pick(g, [egg]);
    expect(g.power(egg)).toBe(8000);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    endTurn(g, 'p1'); // turn 5: your next turn
    expect(g.power(egg)).toBe(8000);
    endTurn(g, 'p2'); // turn 6
    expect(g.power(egg)).toBe(6000);
  });

  it('[Trigger] on the {Egghead} Leader: the Leader keeps +2000 through your next turn', () => {
    const g = triggerGame(ID, { leader: EGG_LEADER });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.leader('p1')]);
    endTurn(g, 'p1');
    expect(g.power(g.leader('p1'))).toBe(7000);
    endTurn(g, 'p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": no {Egghead} card, or choosing none, changes nothing', () => {
    const g = triggerGame(ID, { leader: PLAIN_BLUE, characters: [OTHER] });
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(g.power(g.find('p1', 'characters', OTHER))).toBe(3000);

    const h = triggerGame(ID, { leader: EGG_LEADER, characters: [EGGHEAD] });
    h.act({ type: 'trigger', activate: true });
    none(h);
    expect(h.power(h.find('p1', 'characters', EGGHEAD))).toBe(6000);
  });

  it('has no effect but the [Trigger]: played from hand it is a vanilla 2000', () => {
    const g = game(
      { leader: EGG_LEADER, hand: [ID], costArea: { active: 1, rested: 0 } },
      { leader: 'ST04-001', characters: [PURPLE] },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(2000);
  });
});
