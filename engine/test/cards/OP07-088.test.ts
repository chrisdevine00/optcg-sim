/** OP07-088 Hattori. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, LUCCI, LUCCI_LEADER, mk } from './helpers-op07g4.ts';

const ID = 'OP07-088';

describe('OP07-088 Hattori', () => {
  it('[Your Turn] [On Play]: a [Rob Lucci] Character gains +2000 power during this turn', () => {
    const g = mk({ hand: [ID], characters: [LUCCI, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', LUCCI)]);
    expect(g.power(g.find('p1', 'characters', LUCCI))).toBe(8000);
  });

  it('a [Rob Lucci] Leader can be chosen too', () => {
    const g = mk({ leader: LUCCI_LEADER, hand: [ID] });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('only cards named [Rob Lucci]: other Characters, other Leaders and Hattori himself are not candidates', () => {
    const g = mk({ hand: [ID], characters: [LUCCI, V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', LUCCI))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('"up to 1": may boost nothing', () => {
    const g = mk({ hand: [ID], characters: [LUCCI] });
    play(g, ID);
    none(g);
    expect(g.power(g.find('p1', 'characters', LUCCI))).toBe(6000);
  });

  it('with no [Rob Lucci] on your field nothing is asked', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
