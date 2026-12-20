/**
 * OP02-092 Impel Down (Purple Stage, cost 1, type Impel Down).
 *
 * Card text: "[Activate:Main] You may trash 1 card from your hand and rest this Stage: Look at 3 cards
 * from the top of your deck; reveal up to 1 [Impel Down] type card and add it to your hand. Then,
 * place the rest at the bottom of your deck in any order."
 *
 * Rules: the cost is optional ("You may") and has two parts, trashing 1 card from hand and resting
 * the Stage; a rested Stage cannot pay again. Only the top 3 cards are looked at. "Up to 1" lets the
 * player take none (CR 8-4-4-1). The card taken may be any color, as long as it has the Impel Down type.
 */
import { withAbilities } from '../../../src/testing.ts';
import { describe, expect, it } from 'vitest';
import { act, endTurn, play } from '../helpers.ts';
import {
  accept,
  C,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  fillN,
  kind,
  mine,
  OP,
  payWith,
  sorted,
  abilities,
  theirs,
} from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.impelDown;
const FILL = C.fill;

/** p1 has the Stage in play, a hand of `hand`, and a deck starting with `top`. */
function start(top: string[], hand: string[] = [C.c1, C.c2], rest: string[] = fillN(FILL, 10)) {
  return mine({ stage: ME, hand, deck: [...top, ...rest] });
}

/** Activate, accept the optional cost, trash `trash` from hand. The look-at-3 choice is pending. */
function use(g: TestGame, trash: string = C.c1) {
  const stage = g.find('p1', 'stage', ME);
  act(g, { type: 'activate', card: stage, ability: abilities(g, stage)[0]! });
  if (kind(g) === 'optional') accept(g);
  payWith(g, [g.find('p1', 'hand', trash)]);
}

function orderAny(g: TestGame) {
  for (let i = 0; i < 10 && kind(g) === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}

const deckCards = (g: TestGame) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP02-092 Impel Down: [Activate:Main] trash 1 card and rest this Stage', () => {
  const top = [FILL, OP.shiryu, OP.blueImpel];

  it('adds the chosen [Impel Down] card to the hand; the trashed card goes to the trash', () => {
    const g = start(top);
    use(g);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c2, OP.shiryu].sort());
    expect(sorted(g, 'p1', 'trash')).toEqual([C.c1]);
  });

  it('rests the Stage as part of the cost', () => {
    const g = start(top);
    expect(g.card(g.find('p1', 'stage', ME)).rested).toBe(false);
    use(g);
    expect(g.card(g.find('p1', 'stage', ME)).rested).toBe(true);
  });

  it('the player chooses which card in hand to trash', () => {
    const g = start(top);
    use(g, C.c2);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    orderAny(g);
    expect(sorted(g, 'p1', 'trash')).toEqual([C.c2]);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c1, OP.shiryu].sort());
  });

  it('offers any-color [Impel Down] cards (purple and blue), not other cards', () => {
    const g = start(top);
    use(g);
    expect(choiceCards(g)).toEqual([OP.shiryu, OP.blueImpel].sort());
  });

  it('"up to 1": only one card is added even with two valid cards', () => {
    const g = start(top);
    use(g);
    choose(g, [g.find('p1', 'deck', OP.blueImpel)]);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c2, OP.blueImpel].sort());
    expect(deckCards(g)).toContain(OP.shiryu);
  });

  it('"up to 1": the player may take none; all 3 cards go to the bottom', () => {
    const g = start(top);
    use(g);
    chooseNone(g);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c2]);
    expect(deckCards(g)).toHaveLength(13);
    expect(deckCards(g).slice(0, 10)).toEqual(fillN(FILL, 10));
    expect(deckCards(g).slice(10).sort()).toEqual([...top].sort());
  });

  it('only the top 3 cards are looked at: an [Impel Down] card in 4th place is not offered', () => {
    const g = start([FILL, FILL, FILL], [C.c1, C.c2], [OP.shiryu, ...fillN(FILL, 9)]);
    use(g);
    expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    orderAny(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c2]);
  });

  it('the cards not taken go to the bottom; the 4th card becomes the top of the deck', () => {
    const g = start(top, [C.c1, C.c2], [OP.blugori, ...fillN(FILL, 9)]);
    use(g);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    orderAny(g);
    const d = deckCards(g);
    expect(d).toHaveLength(12);
    expect(d[0]).toBe(OP.blugori);
    expect(d.slice(10).sort()).toEqual([FILL, OP.blueImpel].sort());
  });

  it('a rested Stage cannot be activated again', () => {
    const g = start(top, [C.c1, C.c2, C.c3]);
    use(g);
    choose(g, [g.find('p1', 'deck', OP.shiryu)]);
    orderAny(g);
    expect(canActivate(g, g.find('p1', 'stage', ME))).toBe(false);
  });

  it('with no card in hand the cost cannot be paid', () => {
    const g = start(top, []);
    const stage = g.find('p1', 'stage', ME);
    const offered = abilities(g, stage).length > 0;
    if (offered) {
      act(g, { type: 'activate', card: stage, ability: abilities(g, stage)[0]! });
      if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)) {
        accept(g);
      }
    }
    expect(g.card(stage).rested).toBe(false);
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
  });
});

describe('OP02-092 Impel Down: timing', () => {
  it('can be activated the turn it is played (a Stage has no summoning sickness)', () => {
    const g = mine({ hand: [ME, C.c1], deck: [OP.shiryu, FILL, FILL, ...fillN(FILL, 10)] });
    play(g, g.find('p1', 'hand', ME));
    const stage = g.find('p1', 'stage', ME);
    expect(canActivate(g, stage)).toBe(true);
  });

  it('is a Main Phase ability: it cannot be activated on the opponent’s turn', () => {
    const g = start([FILL, FILL, FILL]);
    endTurn(g);
    g.state = withAbilities(g.state, 'ST01-001', []);
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });

  it('the opponent’s own turn view offers no activation of my Stage', () => {
    const g = theirs({ stage: ME, hand: [C.c1] });
    expect(
      g.legal().some((a) => a.type === 'activate' && a.card === g.find('p1', 'stage', ME)),
    ).toBe(false);
  });
});
