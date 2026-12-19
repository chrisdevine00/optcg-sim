/**
 * OP06-064 Vinsmoke Niji (Character, Purple, cost 3, 3000, Counter +1000, {The Vinsmoke Family}/
 * {GERMA 66}).
 *
 * Card text: "[Activate: Main] DON!! -1 (You may return the specified number of DON!! cards from
 * your field to your DON!! deck.) You may trash this Character: If your Leader has the [GERMA 66]
 * type, play up to 1 [Vinsmoke Niji] with a cost of 5 from your hand or trash."
 *
 * Rules: DON!! -1 and trashing this Character are costs; the Leader condition is read after the
 * costs; "[Vinsmoke Niji]" is a card name; "with a cost of 5" is exact.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  chars,
  choiceCards,
  drive,
  fieldDon,
  hand,
  kind,
  LD,
  start,
  trash,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-064';
const NIJI5 = 'OP06-065'; // [Vinsmoke Niji], cost 5, 6000 ([On Play] DON!! condition)
const NIJI5B = 'OP11-045'; // [Vinsmoke Niji], cost 5, 6000, vanilla
const YONJI4 = 'OP06-067'; // cost 4

function game(o: { hand?: string[]; trash?: string[]; leader?: string } = {}) {
  return start({
    leader: o.leader,
    p1: { characters: [ID], hand: o.hand ?? [NIJI5B], trash: o.trash ?? [] },
    // The opponent has fewer DON!!, so a played OP06-065 does not trigger its own [On Play].
    oppDon: { active: 3, rested: 0 },
  });
}

describe('OP06-064 Vinsmoke Niji: [Activate: Main] DON!! -1, trash this: play [Vinsmoke Niji] (cost 5)', () => {
  it('plays a cost-5 [Vinsmoke Niji] from hand, trashes this Character and returns 1 DON!!', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { targets: [NIJI5B] });
    expect(chars(g)).toEqual([NIJI5B]);
    expect(trash(g)).toEqual([ID]);
    expect(hand(g)).toEqual([]);
    expect(fieldDon(g)).toBe(9);
  });

  it('plays it from the trash as well', () => {
    const g = game({ hand: [], trash: [NIJI5B] });
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { targets: [NIJI5B] });
    expect(chars(g)).toEqual([NIJI5B]);
    expect(trash(g)).toEqual([ID]);
  });

  it('both zones are offered together', () => {
    const g = game({ hand: [NIJI5B], trash: [NIJI5] });
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([NIJI5, NIJI5B].sort());
  });

  it('the played Niji is not paid for: no DON!! is rested beyond the DON!! -1', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { targets: [NIJI5B] });
    expect(fieldDon(g)).toBe(9);
  });

  it('the Leader must have the GERMA 66 type: with another Leader nothing is played', () => {
    const g = game({ leader: LD.kaido });
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { targets: [NIJI5B] });
    expect(chars(g)).not.toContain(NIJI5B);
    expect(hand(g)).toEqual([NIJI5B]);
  });

  it('only a card named [Vinsmoke Niji] with cost exactly 5: a cost-3 Niji and a cost-4 Yonji are not offered', () => {
    const g = game({ hand: [ID, YONJI4, NIJI5B] });
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { stop: true });
    expect(choiceCards(g)).toEqual([NIJI5B]);
  });

  it('"up to 1": may play nothing (the costs are still paid)', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { targets: [] });
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([ID]);
  });

  it('with no DON!! on the field the DON!! -1 cannot be paid: not activatable', () => {
    const g = start({
      p1: { characters: [ID], hand: [NIJI5B] },
      mineDon: { active: 0, rested: 0 },
    });
    expect(canActivate(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('is not limited to once per turn: a second copy can activate in the same turn', () => {
    const g = start({
      p1: { characters: [ID, ID], hand: [NIJI5B, NIJI5B] },
      oppDon: { active: 3, rested: 0 },
    });
    activate(g, g.find('p1', 'characters', ID, 0));
    drive(g, { targets: [NIJI5B] });
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { targets: [NIJI5B] });
    expect(chars(g)).toEqual([NIJI5B, NIJI5B]);
  });
});
