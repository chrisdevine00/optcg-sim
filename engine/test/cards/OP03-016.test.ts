/** OP03-016 Flame Emperor. QA-OP03 Q10. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canAttack, canPick, ids, mk, PLAIN_BLUE } from './helpers-op03g1.ts';
import { atTrigger, trigGame } from './helpers-w6c2.ts';

const ID = 'OP03-016';
const ACE = 'OP03-001';
const pos = (leader: string = ACE, p2chars: string[] = [V.c4, V.c6, V.c7]) =>
  mk({ leader, hand: [ID] }, { leader: PLAIN_BLUE, characters: p2chars });

describe('OP03-016 Flame Emperor', () => {
  it('[Main]: with [Portgas.D.Ace] as your Leader, K.O. up to 1 Character with 8000 power or less; the Leader gains [Double Attack] and +3000 power', () => {
    const g = pos();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true); // 8000
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // 9000
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4, V.c7]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.card(g.leader('p1')).keywords).toContain('Double Attack');
  });

  it('Q10: choosing no Character to K.O. still gives the Leader [Double Attack] and +3000', () => {
    const g = pos();
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.card(g.leader('p1')).keywords).toContain('Double Attack');
  });

  it('the bonus is for this turn only', () => {
    const g = pos();
    play(g, ID);
    none(g);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(g.leader('p1')).keywords).not.toContain('Double Attack');
  });

  it('with another Leader the Event is played and nothing happens', () => {
    const g = pos('ST01-001');
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(canAttack(g, g.leader('p1'), g.leader('p2'))).toBe(true);
  });

  it('[Trigger]: K.O. up to 1 of your opponent’s Characters with 6000 power or less', () => {
    const g = trigGame(ID, { leader: 'ST01-001' }, { characters: [V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // 6000
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // 7000
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p2', 'characters')).toContain(V.c5);
    expect(ids(g, 'p2', 'characters')).not.toContain(V.c4);
  });
});
void atTrigger;
