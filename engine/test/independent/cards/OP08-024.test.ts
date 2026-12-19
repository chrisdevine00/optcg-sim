/**
 * OP08-024 Concelot (Character, Green, cost 3, 4000, Counter +1000, {Minks}, Slash).
 *
 * Card text: "[When Attacking] Up to 1 of your opponent's rested Characters with a cost of 4 or less will
 * not become active in your opponent's next Refresh Phase."
 *
 * Rules: [When Attacking] fires when this Character declares an attack (not when played); no DON!!
 * condition; "up to 1" may pick none (CR 8-4-4-1); only the opponent's next Refresh Phase is skipped
 * (CR 6-2-4); cost limit 4 is inclusive; Leaders are not Characters.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  attackLeader,
  choiceCards,
  choose,
  chooseNone,
  endTurn,
  finishBattle,
  kind,
  mine,
  playCard,
  reachablePickSets,
  restedChar,
} from './helpers-op08-ind-g2.ts';

const CONCELOT = 'OP08-024';

function game() {
  const g = mine(
    LD.kid,
    { characters: [CONCELOT] },
    {
      characters: [
        { card: CH.sunny, rested: true }, // cost 1
        { card: CH.marco, rested: true }, // cost 3
        { card: CH.hajrudin, rested: true }, // cost 4
        { card: CH.kingdew, rested: true }, // cost 5
        CH.sai, // cost 2, active
      ],
    },
  );
  return { g, concelot: g.find('p1', 'characters', CONCELOT) };
}

describe('OP08-024 Concelot: [When Attacking] up to 1 rested cost <=4 opposing Character skips its next Refresh', () => {
  it("happy path: the chosen Character is still rested in the opponent's Main Phase; the others untap", () => {
    const { g, concelot } = game();
    attackLeader(g, concelot);
    choose(g, [g.find('p2', 'characters', CH.hajrudin)]);
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.hajrudin)).toBe(true);
    expect(restedChar(g, 'p2', CH.marco)).toBe(false);
    expect(restedChar(g, 'p2', CH.kingdew)).toBe(false);
  });

  it('candidates: rested Characters with cost 4 or less; cost 5 and the active cost-2 Character are not offered', () => {
    const { g, concelot } = game();
    attackLeader(g, concelot);
    expect(choiceCards(g)).toEqual([CH.sunny, CH.marco, CH.hajrudin].sort());
  });

  it('"up to 1": at most one Character can be chosen', () => {
    const { g, concelot } = game();
    attackLeader(g, concelot);
    const sets = reachablePickSets(g, 4);
    expect(sets.has('')).toBe(true);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
    expect(sets.size).toBe(4); // none, or any one of the three
  });

  it('choosing none: all untap and the attack carries on to the Block Step', () => {
    const { g, concelot } = game();
    attackLeader(g, concelot);
    chooseNone(g);
    expect(kind(g)).toBe('block');
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.hajrudin)).toBe(false);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });

  it('only when attacking: playing Concelot from hand asks nothing', () => {
    const g = mine(
      LD.kid,
      { hand: [CONCELOT] },
      { characters: [{ card: CH.marco, rested: true }] },
    );
    playCard(g, CONCELOT);
    expect(kind(g)).toBe('main');
  });

  it('no DON!! is needed: it fires with none given', () => {
    const { g, concelot } = game();
    expect(g.card(concelot).don).toBe(0);
    attackLeader(g, concelot);
    expect(kind(g)).toBe('choose');
  });

  it('only the NEXT Refresh Phase is skipped: the Character untaps in the one after', () => {
    const { g, concelot } = game();
    attackLeader(g, concelot);
    choose(g, [g.find('p2', 'characters', CH.marco)]);
    finishBattle(g);
    endTurn(g); // p2 turn 4
    expect(restedChar(g, 'p2', CH.marco)).toBe(true);
    endTurn(g); // p1 turn 5
    endTurn(g); // p2 turn 6
    expect(restedChar(g, 'p2', CH.marco)).toBe(false);
  });

  it('a rested opposing Leader is not a Character: with no rested Character nothing is offered', () => {
    const g = mine(LD.kid, { characters: [CONCELOT] }, { characters: [CH.sai] });
    attackLeader(g, g.find('p1', 'characters', CONCELOT));
    expect(kind(g)).toBe('block');
  });

  it('control: without the effect, every rested Character untaps in the Refresh Phase', () => {
    const { g, concelot } = game();
    attackLeader(g, concelot);
    chooseNone(g);
    finishBattle(g);
    endTurn(g);
    for (const c of [CH.sunny, CH.marco, CH.hajrudin, CH.kingdew])
      expect(restedChar(g, 'p2', c)).toBe(false);
  });
});
