/**
 * OP03-094 Air Door (Black Event, cost 4, {CP9}).
 * "[Main] If your Leader's type includes "CP", look at 5 cards from the top of your deck; play up to
 * 1 Character card with a type including "CP" and a cost of 5 or less. Then, trash the rest."
 * "[Trigger] Play up to 1 black Character card with a cost of 3 or less from your trash."
 * Q&A (QA-OP03): the [On Play] of the Character played by this [Main] activates after the rest of the
 * cards are trashed.
 * Scenery: Kumadori {CP9} cost 4, Jabra {CP9} cost 5, Maha {CP0} cost 6, Jerry {CP6} cost 2, Nero {CP9}
 * cost 3, Law (black, not CP) cost 5, Kaku OP03-080 (CP9, cost 5, [On Play] needs 2 {CP} cards in the trash).
 * Leaders: OP07-079 Rob Lucci {CP0}, ST04-001 Kaido (not CP).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  deck,
  deckOf,
  drive,
  hand,
  kind,
  LD3,
  mine,
  offeredCards,
  SC3,
  sorted,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g4.ts';

const AIR = 'OP03-094';
const KAKU = 'OP03-080';

function game(top: string[], leader: string = LD3.cp0, p2chars: string[] = []) {
  const g = mine({ hand: [AIR], deck: deckOf(top) }, { characters: p2chars }, leader);
  play(g, g.find('p1', 'hand', AIR));
  return g;
}

describe('OP03-094 Air Door: [Main] CP Leader: look at 5, play a {CP} Character (cost 5 or less), trash the rest', () => {
  it('offers only {CP} Characters with cost 5 or less among the top 5', () => {
    const g = game([SC3.kumadori4, SC3.jabra5, SC3.maha6, SC3.law5, V.c1]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted([SC3.kumadori4, SC3.jabra5]));
  });

  it('plays the chosen Character onto the field (active) and trashes the other 4', () => {
    const g = game([SC3.kumadori4, SC3.jabra5, SC3.maha6, SC3.law5, V.c1]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', SC3.jabra5)] });
    expect(chars(g)).toEqual([SC3.jabra5]);
    expect(g.card(g.find('p1', 'characters', SC3.jabra5)).rested).toBe(false);
    expect(sorted(trash(g))).toEqual(sorted([AIR, SC3.kumadori4, SC3.maha6, SC3.law5, V.c1]));
  });

  it('a cost-5 {CP} Character (the boundary) can be played; a cost-6 one cannot', () => {
    const g = game([SC3.maha6, SC3.jabra5, V.c1, V.c2, V.c3]);
    expect(offeredCards(g)).toEqual([SC3.jabra5]);
  });

  it('the cards below the top 5 stay in the deck', () => {
    const g = game([SC3.kumadori4, V.c1, V.c2, V.c3, V.c4, SC3.jerry2]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', SC3.kumadori4)] });
    expect(deck(g)[0]).toBe(SC3.jerry2);
    expect(hand(g)).toEqual([]);
  });

  it('a Leader whose type does not include "CP" (Kaido): nothing is looked at or played', () => {
    const g = game([SC3.kumadori4, V.c1, V.c2, V.c3, V.c4], LD3.kaido);
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
    expect(deck(g)[0]).toBe(SC3.kumadori4);
  });

  it('"up to 1": playing nothing trashes all 5 cards', () => {
    const g = game([SC3.kumadori4, SC3.jabra5, V.c1, V.c2, V.c3]);
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toHaveLength(6);
  });

  it('only 1 Character is played even with several candidates', () => {
    const g = game([SC3.kumadori4, SC3.jabra5, SC3.nero3, V.c1, V.c2]);
    drive(g, 'p1', { want: [g.find('p1', 'deck', SC3.nero3), g.find('p1', 'deck', SC3.jabra5)] });
    expect(chars(g)).toHaveLength(1);
    expect(trash(g)).toHaveLength(5);
  });

  it('QA-OP03: the played Character’s [On Play] resolves after "trash the rest" (Kaku finds {CP} cards in the trash)', () => {
    const g = game([KAKU, SC3.jerry2, SC3.nero3, V.c1, V.c2], LD3.cp0, [V.c3]);
    drive(g, 'p1', {
      want: [g.find('p1', 'deck', KAKU), g.find('p2', 'characters', V.c3)],
    });
    expect(chars(g)).toContain(KAKU);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('[Trigger]: plays up to 1 black Character with cost 3 or less from the trash (cost 4 and non-black are not offered)', () => {
    const g = triggerHit(
      { life: [AIR, V.gordon, V.gordon, V.gordon], trash: [SC3.nero3, SC3.kumadori4, V.c1] },
      {},
      LD3.cp0,
    );
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([SC3.nero3]);
    drive(g, 'p1', { want: [g.find('p1', 'trash', SC3.nero3)] });
    expect(chars(g)).toEqual([SC3.nero3]);
  });
});
