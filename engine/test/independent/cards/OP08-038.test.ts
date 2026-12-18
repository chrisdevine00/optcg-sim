/**
 * OP08-038 We Would Never Sell a Comrade to an Enemy!!! (Event, Green, cost 1, {Minks}/{The Akazaya Nine}).
 *
 * Card text: "[Main] You may rest 2 of your Characters: None of your Characters can be K.O.'d by your
 * opponent's effects until the end of your opponent's next turn.
 * [Trigger] Rest up to 1 of your opponent's Characters with a cost of 3 or less."
 *
 * Rules: "You may ... :" is an optional cost (CR 8-3-1-4); it needs 2 active Characters; the protection
 * covers K.O. by the opponent's effects only, not battle; it applies to the Characters on the field when
 * the Event resolves (QA-OP08 Q6: a Character played afterwards is not covered); duration "until the end
 * of your opponent's next turn" (CR 8-?). The opponent's K.O. effect is OP18-115 (K.O. a Character with
 * a cost of 5 or less).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  act,
  attack,
  choose,
  choices,
  decline,
  endTurn,
  finishEmpty,
  hitAndTrigger,
  kind,
  mainEvent,
  mine,
  noDefence,
  offered,
  playCard,
  restedChar,
  skipUnusable,
  theirs,
  trash,
  choiceCards,
} from './helpers-op08-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const EVENT = 'OP08-038';
const KO = 'OP18-115';

function game(chars: string[] = [CH.sai, CH.marco, CH.hajrudin], hand: string[] = [EVENT]) {
  return mine(
    LD.minks,
    { hand, characters: chars },
    { hand: [KO], costArea: { active: 5, rested: 0 }, characters: [CH.sunny] },
  );
}
function play(g: TestGame, costPicks: string[]) {
  mainEvent(g, g.find('p1', 'hand', EVENT), {
    cost: costPicks.map((c) => g.find('p1', 'characters', c)),
  });
}
/** p2 plays OP18-115 on its turn and aims at `target`. */
function koEffect(g: TestGame, target: string) {
  const ev = g.find('p2', 'hand', KO);
  act(g, { type: 'playCard', card: ev });
  if (kind(g) === 'choose' && choices(g).includes(target)) choose(g, [target]);
  finishEmpty(g, 'p2');
  finishEmpty(g, 'p1');
}
const alive = (g: TestGame, c: string) => g.zone('p1', 'characters').some((x) => x.card === c);

describe("OP08-038 We Would Never Sell a Comrade: [Main] rest 2 Characters: none of your Characters can be K.O.'d by effects; [Trigger] rest a cost <=3 Character", () => {
  it("happy path: the two cost Characters are rested; the opponent's K.O. effect cannot remove any of our three Characters", () => {
    const g = game();
    play(g, [CH.sai, CH.marco]);
    expect(restedChar(g, 'p1', CH.sai)).toBe(true);
    expect(restedChar(g, 'p1', CH.marco)).toBe(true);
    expect(restedChar(g, 'p1', CH.hajrudin)).toBe(false);
    endTurn(g);
    koEffect(g, g.find('p1', 'characters', CH.hajrudin));
    expect(alive(g, CH.hajrudin)).toBe(true);
  });

  it('"None of your Characters": the Characters rested as the cost are protected too', () => {
    const g = game();
    play(g, [CH.sai, CH.marco]);
    endTurn(g);
    koEffect(g, g.find('p1', 'characters', CH.sai));
    expect(alive(g, CH.sai)).toBe(true);
  });

  it('control: without the Event the same K.O. effect removes the Character', () => {
    const g = game();
    endTurn(g);
    koEffect(g, g.find('p1', 'characters', CH.hajrudin));
    expect(alive(g, CH.hajrudin)).toBe(false);
    expect(trash(g, 'p1')).toContain(CH.hajrudin);
  });

  it('QA-OP08 Q6: a Character played after the Event resolved is not protected', () => {
    const g = game([CH.sai, CH.marco], [EVENT, CH.hajrudin]);
    play(g, [CH.sai, CH.marco]);
    playCard(g, CH.hajrudin);
    endTurn(g);
    koEffect(g, g.find('p1', 'characters', CH.hajrudin));
    expect(alive(g, CH.hajrudin)).toBe(false);
  });

  it('only "by your opponent\'s effects": a rested protected Character is still K.O.\'d in battle', () => {
    const g = game();
    play(g, [CH.sai, CH.marco]);
    endTurn(g);
    attack(g, g.leader('p2'), g.find('p1', 'characters', CH.marco));
    noDefence(g);
    expect(alive(g, CH.marco)).toBe(false);
  });

  it('the cost needs 2 Characters: with only 1 the effect cannot be used and nothing is protected', () => {
    const g = game([CH.hajrudin]);
    act(g, { type: 'playCard', card: g.find('p1', 'hand', EVENT) });
    skipUnusable(g, 'p1');
    expect(restedChar(g, 'p1', CH.hajrudin)).toBe(false);
    endTurn(g);
    koEffect(g, g.find('p1', 'characters', CH.hajrudin));
    expect(alive(g, CH.hajrudin)).toBe(false);
  });

  it('"You may": declining the cost rests nothing and protects nothing', () => {
    const g = game();
    act(g, { type: 'playCard', card: g.find('p1', 'hand', EVENT) });
    if (offered(g, 'p1')) decline(g);
    expect(g.zone('p1', 'characters').filter((c) => c.rested)).toHaveLength(0);
    endTurn(g);
    koEffect(g, g.find('p1', 'characters', CH.hajrudin));
    expect(alive(g, CH.hajrudin)).toBe(false);
  });

  it('[Trigger]: rest up to 1 opposing Character with cost 3 or less (cost 3 yes, cost 4 no)', () => {
    const g = theirs(
      LD.minks,
      { life: [EVENT, F.green, F.green, F.green] },
      { characters: [CH.marco, CH.hajrudin, CH.sunny] },
    );
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choiceCards(g)).toEqual([CH.marco, CH.sunny].sort());
    choose(g, [g.find('p2', 'characters', CH.marco)]);
    finishEmpty(g, 'p1');
    expect(restedChar(g, 'p2', CH.marco)).toBe(true);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });

  it('[Trigger] declined: nothing is rested', () => {
    const g = theirs(
      LD.minks,
      { life: [EVENT, F.green, F.green, F.green] },
      { characters: [CH.marco] },
    );
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(restedChar(g, 'p2', CH.marco)).toBe(false);
  });
});
