/**
 * OP08-059 Alber (Character, Purple, cost 4, 5000, Counter +1000, Animal Kingdom Pirates / Lunarian).
 *
 * Card text: "[Activate:Main] You may trash this Character: If your Leader has the [Animal Kingdom
 * Pirates] type and you have 10 DON!! cards on your field, play up to 1 [King] with a cost of 7 or
 * less from your hand."
 *
 * Rules: DON!! on the field = cost area (active and rested) plus DON!! given to cards. The cost
 * (trash this Character) is paid first; if the "If" fails nothing else happens (CR 8-3-3).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  kind,
  LEAD,
  myTurn,
  RED,
  settleNo,
  side,
} from './kit.ts';
import { AK, charsOf, handOf, LD, NO, trashOf } from './helpers-op08-ind-g3.ts';

const ALBER = 'OP08-059';

function game(p1: Partial<PlayerSpec> = {}, leader: string = LD.kaido) {
  return myTurn(
    side(leader, NO.gordon1, {
      characters: [ALBER],
      hand: [AK.king7, AK.king6],
      costArea: { active: 10, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED),
  );
}
const alber = (g: ReturnType<typeof game>) => g.find('p1', 'characters', ALBER);

describe('OP08-059 Alber: [Activate: Main] trash this: AKP Leader + 10 DON!!: play a [King] cost <= 7 from hand', () => {
  it('happy path: Alber is trashed and a cost-7 [King] is played from the hand', () => {
    const g = game();
    activate(g, alber(g));
    choose(g, [g.find('p1', 'hand', AK.king7)]);
    settleNo(g, 'p1');
    expect(trashOf(g)).toEqual([ALBER]);
    expect(charsOf(g)).toEqual([AK.king7]);
    expect(handOf(g)).toEqual([AK.king6]);
  });

  it('a [King] with cost 9 is not offered; two Kings of cost 7 or less are', () => {
    const g = game({ hand: [AK.king7, AK.king6, AK.king9] });
    activate(g, alber(g));
    expect(choiceCards(g).sort()).toEqual([AK.king6, AK.king7].sort());
  });

  it('only a card named [King]: other Animal Kingdom Pirates cards in hand are not offered', () => {
    const g = game({ hand: [AK.king7, AK.pageOne4, AK.ulti4] });
    activate(g, alber(g));
    expect(choiceCards(g)).toEqual([AK.king7]);
  });

  it('the 10 DON!! count includes rested DON!! and DON!! given to cards', () => {
    const g = game({
      costArea: { active: 3, rested: 3 },
      characters: [ALBER, { card: NO.gordon1, don: 4 }],
    });
    activate(g, alber(g));
    expect(choiceCards(g).sort()).toEqual([AK.king6, AK.king7].sort());
  });

  it('with only 9 DON!! on the field the cost is paid but no [King] is played', () => {
    const g = game({ costArea: { active: 9, rested: 0 } });
    activate(g, alber(g));
    if (kind(g) !== 'main') settleNo(g, 'p1');
    expect(trashOf(g)).toEqual([ALBER]);
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toEqual([AK.king6, AK.king7].sort());
  });

  it('a Leader without the Animal Kingdom Pirates type: Alber is trashed, nothing is played', () => {
    const g = game({}, LD.katakuri);
    activate(g, alber(g));
    if (kind(g) !== 'main') settleNo(g, 'p1');
    expect(trashOf(g)).toEqual([ALBER]);
    expect(charsOf(g)).toEqual([]);
  });

  it('"up to 1": choosing none plays nothing, but Alber is still trashed', () => {
    const g = game();
    activate(g, alber(g));
    chooseNone(g);
    expect(trashOf(g)).toEqual([ALBER]);
    expect(charsOf(g)).toEqual([]);
  });

  it('the [King] is played by the effect without paying its cost: no DON!! is rested', () => {
    const g = game();
    activate(g, alber(g));
    choose(g, [g.find('p1', 'hand', AK.king7)]);
    settleNo(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
  });

  it('no [King] in hand: the effect can still be activated and plays nothing', () => {
    const g = game({ hand: [AK.pageOne4] });
    expect(canActivate(g, alber(g))).toBe(true);
    activate(g, alber(g));
    if (kind(g) !== 'main') settleNo(g, 'p1');
    expect(charsOf(g)).toEqual([]);
  });
});
