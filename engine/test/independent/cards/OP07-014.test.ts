/**
 * OP07-014 Moda (Character, Red, cost 1, 0 power, Counter +2000, type Lulucia Kingdom).
 *
 * Card text (cards/data):
 *   "[Your Turn][On Play] Up to 1 of your [Portgas.D.Ace] cards gains +2000 power during this turn."
 *
 * Official Q&A: Q6 (QA-OP07): [Your Turn] and [On Play] are one ability, not two.
 * Rules relied on: a "[Portgas.D.Ace] card" is any card with that name (a Leader is a card too);
 * "up to 1" may be none; RL-09 "during this turn".
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  LD,
  playCard,
  SC,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-014';
const ACE_CHAR = 'OP02-013'; // Portgas.D.Ace, Red, cost 7, 7000
const ACE_BLUE = 'OP08-052'; // Portgas.D.Ace, Blue, cost 5, 6000

function setup(oppChars: string[] = []) {
  return game(
    {
      hand: [ME],
      costArea: { active: 1, rested: 0 },
      characters: [ACE_CHAR, SC.c1p3],
    },
    { characters: oppChars },
    LD.ace,
  );
}

describe('OP07-014 Moda: [Your Turn][On Play] up to 1 [Portgas.D.Ace] card +2000', () => {
  it('happy path: a [Portgas.D.Ace] Character goes from 7000 to 9000', () => {
    const g = setup();
    playCard(g, ME);
    const ace = g.find('p1', 'characters', ACE_CHAR);
    choose(g, [ace]);
    expect(g.power(ace)).toBe(9000);
  });

  it('the Leader [Portgas.D.Ace] is a candidate too (5000 → 7000)', () => {
    const g = setup();
    playCard(g, ME);
    expect(choiceCards(g)).toEqual(['OP03-001', ACE_CHAR].sort());
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('only cards named [Portgas.D.Ace]: Komachiyo and Moda herself are not offered', () => {
    const g = setup();
    playCard(g, ME);
    const names = choiceCards(g);
    expect(names).not.toContain(SC.c1p3);
    expect(names).not.toContain(ME);
  });

  it('only my cards: an opposing [Portgas.D.Ace] is not offered', () => {
    const g = setup([ACE_BLUE]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual(['OP03-001', ACE_CHAR].sort());
  });

  it('"up to 1": choosing none gives no power', () => {
    const g = setup();
    playCard(g, ME);
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', ACE_CHAR))).toBe(7000);
    expect(kind(g)).toBe('main');
  });

  it('only 1 card gets the boost: the other Ace candidate stays unchanged', () => {
    const g = setup();
    playCard(g, ME);
    choose(g, [g.find('p1', 'characters', ACE_CHAR)]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"during this turn": the boost is gone next turn', () => {
    const g = setup();
    playCard(g, ME);
    const ace = g.find('p1', 'characters', ACE_CHAR);
    choose(g, [ace]);
    endTurn(g);
    expect(g.power(ace)).toBe(7000);
  });

  it('with no [Portgas.D.Ace] on my side the play still completes (Leader Luffy, no Ace Character)', () => {
    const g = game(
      { hand: [ME], costArea: { active: 1, rested: 0 }, characters: [SC.c1p3] },
      {},
      LD.luffy,
    );
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });
});
