/**
 * OP08-022 Inuarashi (Character, Green, cost 5, 6000, Counter +1000, {Minks}/{The Akazaya Nine}, Slash).
 *
 * Card text: "[On Play] If your Leader has the {Minks} type, up to 2 of your opponent's rested Characters
 * with a cost of 5 or less will not become active in your opponent's next Refresh Phase."
 *
 * Rules: "If" is checked on resolution (CR 8-3-3); "up to 2" may pick 0, 1 or 2 (CR 8-4-4-1); only the
 * opponent's next Refresh Phase is skipped for the chosen Characters (CR 6-2-4); Leaders are not
 * Characters; cost limit 5 is inclusive.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  choiceCards,
  choose,
  chooseNone,
  endTurn,
  kind,
  mine,
  myTurn,
  playCard,
  side,
  restedChar,
  settleYes,
} from './helpers-op08-ind-g2.ts';

const INUARASHI = 'OP08-022';

function game(leader: string = LD.minks) {
  const g = mine(
    leader,
    { hand: [INUARASHI] },
    {
      characters: [
        { card: CH.sunny, rested: true }, // cost 1
        { card: CH.marco, rested: true }, // cost 3
        { card: CH.kingdew, rested: true }, // cost 5
        { card: CH.thatch, rested: true }, // cost 6
        CH.sai, // cost 2, active
      ],
    },
  );
  playCard(g, INUARASHI);
  return g;
}
const ids = (g: ReturnType<typeof game>, ...c: string[]) =>
  c.map((x) => g.find('p2', 'characters', x));

describe('OP08-022 Inuarashi: [On Play] Minks Leader: up to 2 rested cost <=5 opposing Characters skip their next Refresh', () => {
  it("happy path: the two chosen Characters are still rested in the opponent's Main Phase; the unchosen ones untap", () => {
    const g = game();
    choose(g, ids(g, CH.kingdew, CH.marco));
    endTurn(g);
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(true);
    expect(restedChar(g, 'p2', CH.marco)).toBe(true);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
    expect(restedChar(g, 'p2', CH.thatch)).toBe(false);
  });

  it('candidates: rested Characters with cost 5 or less (cost 6 and the active cost-2 Character are not offered)', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([CH.sunny, CH.marco, CH.kingdew].sort());
  });

  it('"up to 2": with 3 candidates, after 2 picks the third is not chosen and untaps', () => {
    const g = game();
    choose(g, ids(g, CH.sunny, CH.marco));
    expect(kind(g)).toBe('main');
    endTurn(g);
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(false);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(true);
  });

  it('"up to 2": picking only one is fine', () => {
    const g = game();
    choose(g, ids(g, CH.marco));
    endTurn(g);
    expect(restedChar(g, 'p2', CH.marco)).toBe(true);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(false);
  });

  it('picking none: everything untaps normally', () => {
    const g = game();
    chooseNone(g);
    endTurn(g);
    for (const c of [CH.sunny, CH.marco, CH.kingdew, CH.thatch])
      expect(restedChar(g, 'p2', c)).toBe(false);
  });

  it('CR 8-3-3: a Leader without the {Minks} type gets no effect: nothing is asked and all untap', () => {
    const g = game(LD.kid);
    expect(kind(g)).toBe('main');
    endTurn(g);
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(false);
    expect(restedChar(g, 'p2', CH.marco)).toBe(false);
  });

  it('only the NEXT Refresh Phase is skipped: they untap in the one after', () => {
    const g = game();
    choose(g, ids(g, CH.kingdew));
    endTurn(g); // p2 turn 4: still rested
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(true);
    endTurn(g); // p1 turn 5
    endTurn(g); // p2 turn 6
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(false);
  });

  it('with no rested opposing Character nothing is asked', () => {
    const g = mine(LD.minks, { hand: [INUARASHI] }, { characters: [CH.sai] });
    playCard(g, INUARASHI);
    settleYes(g, 'p1');
    expect(kind(g)).toBe('main');
  });

  it('a rested opposing Leader is not a Character: it is not offered and untaps normally', () => {
    const g = myTurn(
      side(LD.minks, F.green, { hand: [INUARASHI], costArea: { active: 10, rested: 0 } }),
      side({ card: LD.luffy, rested: true } as unknown as string, F.red, {
        characters: [{ card: CH.marco, rested: true }],
      }),
    );
    playCard(g, INUARASHI);
    expect(choiceCards(g)).toEqual([CH.marco]);
    chooseNone(g);
    endTurn(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });
});
