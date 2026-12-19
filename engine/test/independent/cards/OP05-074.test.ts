/**
 * OP05-074 Eustass"Captain"Kid (Character, Purple, cost 5, 6000, Counter +1000, Kid Pirates).
 *
 * Card text: "[Blocker] [Your Turn][Once Per Turn] When a DON!! card on your field is returned to your
 * DON!! deck, add up to 1 DON!! card from your DON!! deck and set it as active."
 * DON!! is returned here by OP05-078 Punk Rotten ([Main] DON!! −1) and OP05-075 Mr.1.
 */
import { describe, expect, it } from 'vitest';
import { attack, blockers, passBlock } from '../helpers.ts';
import {
  accept,
  choose,
  donOf,
  LD,
  mine,
  offered,
  payDon,
  playCard,
  SC,
  takeMost,
  theirs,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-074';
const PUNK = 'OP05-078';

function punk(g: ReturnType<typeof mine>) {
  playCard(g, PUNK);
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
  choose(g, [g.find('p1', 'characters', ME)]);
  takeMost(g);
}
const setup = (extra: object = {}) =>
  mine(
    { hand: [PUNK, 'OP05-078'], characters: [ME], costArea: { active: 5, rested: 0 }, ...extra },
    {},
    LD.kidLeader,
  );

describe('OP05-074 Eustass"Captain"Kid', () => {
  it('[Blocker]: can block', () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c5] });
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('my turn: after a DON!! is returned to the deck, 1 active DON!! is added', () => {
    const g = setup();
    punk(g);
    // 5 active: Punk Rotten cost 2 rests 2 (3 active), DON!! -1 returns 1 (2 active), Kid adds 1 active (3).
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });

  it('without Kid on the field no DON!! is added', () => {
    const g = setup({ characters: [SC.c2] });
    playCard(g, PUNK);
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2, deck: 6 });
  });

  it('[Once Per Turn]: a second DON!! return in the same turn adds nothing more', () => {
    const g = setup({ hand: [PUNK, PUNK], costArea: { active: 8, rested: 0 } });
    punk(g);
    playCard(g, PUNK);
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'characters', ME)]);
    takeMost(g);
    // total field DON!! after: 8 - 1 (first return) + 1 (Kid) - 1 (second return) = 7, no second add
    const d = donOf(g, 'p1');
    expect(d.active + d.rested + d.given).toBe(7);
  });

  it("[Your Turn]: on the opponent's turn a DON!! returned by Mr.1 adds nothing", () => {
    const g = theirs(
      { characters: [ME, 'OP05-075'], costArea: { active: 5, rested: 0 } },
      { characters: [SC.c5] },
    );
    attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested + d.given).toBe(4);
    void passBlock;
  });

  it('the added DON!! is set active, not rested', () => {
    const g = setup();
    punk(g);
    expect(donOf(g, 'p1').active).toBe(3);
  });
});
