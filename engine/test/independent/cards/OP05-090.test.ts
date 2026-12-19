/**
 * OP05-090 Riku Doldo III (Character, Black, cost 4, 5000, Counter +1000, [Blocker], type Dressrosa).
 *
 * Card text (cards/data):
 *   "[Blocker] [On Play] / [On K.O.] Up to 1 of your [Dressrosa] type Characters gains +2000 power
 *    during this turn."
 *
 * Rules: [Blocker] (CR 10-1-1) rests it to become the new target. Both abilities give +2000 to up
 * to 1 {Dressrosa} Character (Riku itself is one), "up to" allows 0, and "during this turn" ends at
 * the end of the turn (CR 6-6-1-3).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, fill, passBlock } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, reachablePickSets, side, theirTurn } from './kit.ts';
import { sorted, SC } from './helpers-op05-ind-g4.ts';

const RIKU = 'OP05-090';

function playRiku(chars: string[] = [SC.bellamy, SC.sai]) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [RIKU],
      characters: chars,
      costArea: { active: 4, rested: 0 },
      deck: fill(SC.mohji, 5),
    }),
    side(SC.luffy, SC.sunny),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', RIKU) });
  // pay 4 DON!! only while asked
  for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
    const p = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    if (!p) break;
    g.act(p);
  }
  return g;
}

/** p2's Thatch (8000) attacks Riku (rested, 5000): Riku is K.O.'d. */
function riku_ko(others: string[]) {
  const g = theirTurn(
    side(SC.crocodile, SC.mohji, {
      characters: [{ card: RIKU, rested: true }, ...others],
      deck: fill(SC.mohji, 5),
    }),
    side(SC.luffy, SC.sunny, { characters: [SC.thatch] }),
  );
  attack(g, g.find('p2', 'characters', SC.thatch), g.find('p1', 'characters', RIKU));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP05-090 Riku Doldo III: [Blocker]; [On Play] / [On K.O.] a {Dressrosa} Character gains +2000', () => {
  it('[On Play]: only {Dressrosa} Characters (Bellamy, Riku itself) are offered, not Sai', () => {
    const g = playRiku();
    expect(kind(g)).toBe('choose');
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.bellamy, RIKU]));
  });

  it('[On Play]: the chosen Character gains +2000 power (Bellamy 4000 to 6000)', () => {
    const g = playRiku();
    const b = g.find('p1', 'characters', SC.bellamy);
    choose(g, [b]);
    expect(g.power(b)).toBe(6000);
    expect(g.power(g.find('p1', 'characters', SC.sai))).toBe(4000);
  });

  it('[On Play]: Riku itself may be chosen (5000 to 7000)', () => {
    const g = playRiku();
    const r = g.find('p1', 'characters', RIKU);
    choose(g, [r]);
    expect(g.power(r)).toBe(7000);
  });

  it('[On Play]: with no other {Dressrosa} Character, Riku is the only candidate', () => {
    const g = playRiku([SC.sai]);
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sets).toEqual([RIKU]);
  });

  it('"up to 1": choosing nobody leaves every power unchanged', () => {
    const g = playRiku();
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', SC.bellamy))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', RIKU))).toBe(5000);
  });

  it('"during this turn": the bonus is gone on the opponent\'s next turn', () => {
    const g = playRiku();
    const b = g.find('p1', 'characters', SC.bellamy);
    choose(g, [b]);
    act(g, { type: 'endTurn' });
    expect(g.power(b)).toBe(4000);
  });

  it("[On K.O.]: when Riku is K.O.'d, a {Dressrosa} Character gains +2000 that turn", () => {
    const g = riku_ko([SC.bellamy]);
    expect(kind(g)).toBe('choose');
    const b = g.find('p1', 'characters', SC.bellamy);
    choose(g, [b]);
    expect(g.power(b)).toBe(6000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([RIKU]);
  });

  it("[On K.O.]: the K.O.'d Riku is no longer on the field, so only the other {Dressrosa} Character is offered", () => {
    const g = riku_ko([SC.bellamy, SC.sai]);
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sets).toEqual([SC.bellamy]);
  });

  it("no [On K.O.] when Riku is not K.O.'d (weaker attacker)", () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, {
        characters: [{ card: RIKU, rested: true }, SC.bellamy],
        deck: fill(SC.mohji, 5),
      }),
      side(SC.luffy, SC.sunny, { characters: [SC.sai] }),
    );
    attack(g, g.find('p2', 'characters', SC.sai), g.find('p1', 'characters', RIKU));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).not.toBe('choose');
    expect(g.power(g.find('p1', 'characters', SC.bellamy))).toBe(4000);
  });

  it('[Blocker]: Riku may block an attack on the Leader and becomes the target', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { characters: [RIKU], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { characters: [SC.sai] }),
    );
    attack(g, g.find('p2', 'characters', SC.sai), g.leader('p1'));
    const riku = g.find('p1', 'characters', RIKU);
    expect(blockers(g)).toEqual([riku]);
    act(g, { type: 'block', blocker: riku });
    expect(g.card(riku).rested).toBe(true);
  });
});
