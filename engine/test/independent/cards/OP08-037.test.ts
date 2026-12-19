/**
 * OP08-037 Garchu (Event, Green, cost 1, {Minks}).
 *
 * Card text: "[Main] You may rest 1 of your {Minks} type Characters: Rest up to 1 of your opponent's
 * Characters.
 * [Trigger] Draw 1 card."
 *
 * Rules: "You may ... :" is an optional cost (CR 8-3-1-4); the cost must be an active {Minks} Character
 * (a card cannot be rested twice, CR 1-3-2-1); the effect after the colon resolves only if the cost is
 * paid; "up to 1" may pick none (CR 8-4-4-1); Leaders are not Characters; [Trigger] needs no cost.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  V,
  act,
  choiceCards,
  choices,
  choose,
  finishEmpty,
  hand,
  hitAndTrigger,
  kind,
  mainEvent,
  mine,
  offered,
  accept,
  decline,
  restedChar,
  theirs,
  trash,
  skipUnusable,
  deck,
} from './helpers-op08-ind-g2.ts';

const GARCHU = 'OP08-037';

function game(chars: (string | { card: string; rested?: boolean })[] = [V.bb, V.tristan, CH.sai]) {
  return mine(
    LD.minks,
    { hand: [GARCHU], characters: chars },
    { characters: [CH.thatch, CH.sunny] },
  );
}
function startMain(g: ReturnType<typeof game>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', GARCHU) });
}

describe('OP08-037 Garchu: [Main] you may rest 1 {Minks} Character: rest up to 1 opposing Character; [Trigger] draw 1', () => {
  it('happy path: the {Minks} Character is rested as the cost and the chosen opposing Character is rested', () => {
    const g = game();
    mainEvent(g, g.find('p1', 'hand', GARCHU), {
      cost: [g.find('p1', 'characters', V.bb)],
      picks: [[g.find('p2', 'characters', CH.thatch)]],
    });
    expect(restedChar(g, 'p1', V.bb)).toBe(true);
    expect(restedChar(g, 'p1', V.tristan)).toBe(false);
    expect(restedChar(g, 'p2', CH.thatch)).toBe(true);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
    expect(trash(g)).toEqual([GARCHU]);
  });

  it('the cost can only be an active {Minks} Character (not the non-{Minks} one, not an already rested one)', () => {
    const g = game([V.bb, { card: V.tristan, rested: true }, CH.sai]);
    startMain(g);
    if (offered(g, 'p1')) accept(g);
    // exactly one legal cost: the engine may pay it on its own, or ask with that one candidate
    if (choices(g).some((i) => g.card(i).zone === 'characters' && g.card(i).owner === 'p1')) {
      expect(choiceCards(g)).toEqual([V.bb]);
    } else {
      expect(restedChar(g, 'p1', V.bb)).toBe(true);
      expect(restedChar(g, 'p1', CH.sai)).toBe(false);
    }
  });

  it('the target is any opposing Character whatever its cost (cost 6 included), never the Leader', () => {
    const g = game();
    startMain(g);
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.find('p1', 'characters', V.bb)]);
    expect(choiceCards(g)).toEqual([CH.thatch, CH.sunny].sort());
  });

  it('"You may": declining leaves the {Minks} Character active and rests nothing; the Event still goes to the trash', () => {
    const g = game();
    startMain(g);
    if (offered(g, 'p1')) decline(g);
    expect(restedChar(g, 'p1', V.bb)).toBe(false);
    expect(restedChar(g, 'p2', CH.thatch)).toBe(false);
    expect(trash(g)).toEqual([GARCHU]);
  });

  it('with no {Minks} Character the cost cannot be paid: nothing is rested', () => {
    const g = game([CH.sai, CH.marco]);
    startMain(g);
    skipUnusable(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(restedChar(g, 'p2', CH.thatch)).toBe(false);
    expect(restedChar(g, 'p1', CH.sai)).toBe(false);
  });

  it('"up to 1": after paying, choosing no target still leaves the cost paid', () => {
    const g = game();
    mainEvent(g, g.find('p1', 'hand', GARCHU), {
      cost: [g.find('p1', 'characters', V.bb)],
      picks: [[]],
    });
    expect(restedChar(g, 'p1', V.bb)).toBe(true);
    expect(restedChar(g, 'p2', CH.thatch)).toBe(false);
  });

  it('only one opposing Character is rested', () => {
    const g = game();
    mainEvent(g, g.find('p1', 'hand', GARCHU), {
      cost: [g.find('p1', 'characters', V.bb)],
      picks: [[g.find('p2', 'characters', CH.thatch)]],
    });
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });

  it('[Trigger]: revealed from Life, activating it draws 1 card', () => {
    const g = theirs(LD.minks, { life: [GARCHU, F.green, F.green, F.green] }, {});
    const deckBefore = deck(g).length;
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    finishEmpty(g, 'p1');
    expect(deck(g).length).toBe(deckBefore - 1);
    expect(hand(g)).toEqual([F.blue]); // the Event was played from Life; the one card in hand is the draw
  });

  it('[Trigger] declined: nothing is drawn and the Life card goes to the hand', () => {
    const g = theirs(LD.minks, { life: [GARCHU, F.green, F.green, F.green] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(hand(g)).toEqual([GARCHU]);
  });
});
