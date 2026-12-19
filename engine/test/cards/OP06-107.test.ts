/** OP06-107 Kouzuki Momonosuke. */
import { describe, expect, it } from 'vitest';
import { dec, none, option, pick, play, V } from './helpers.ts';
import { canPick, mk, names, WANO1, WANO3 } from './helpers-op06g4.ts';

const ID = 'OP06-107';
const OTHER_MOMO = 'OP01-041';

describe('OP06-107 Kouzuki Momonosuke', () => {
  it('is a [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
  it('[On Play]: adds up to 1 of your {Land of Wano} Characters to the top of your Life face-up', () => {
    const g = mk({ hand: [ID], characters: [WANO3, V.c1], life: [V.c4, V.c5] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', WANO3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', WANO3)]);
    option(g, dec(g)!.options!.find((o) => /top/i.test(o.label))!.id);
    expect(names(g, 'p1', 'life')).toEqual([WANO3, V.c4, V.c5]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
    expect(names(g, 'p1', 'characters')).not.toContain(WANO3);
  });
  it('may go to the bottom of the Life cards', () => {
    const g = mk({ hand: [ID], characters: [WANO1], life: [V.c4, V.c5] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', WANO1)]);
    option(g, dec(g)!.options!.find((o) => /bottom/i.test(o.label))!.id);
    expect(names(g, 'p1', 'life')).toEqual([V.c4, V.c5, WANO1]);
  });
  it('cannot add itself or another card named [Kouzuki Momonosuke] (Q&A OP06 Q51)', () => {
    const g = mk({ hand: [ID], characters: [OTHER_MOMO] });
    play(g, ID);
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(0);
    expect(names(g, 'p1', 'characters').sort()).toEqual([OTHER_MOMO, ID].sort());
  });
  it('"up to 1": may add nothing', () => {
    const g = mk({ hand: [ID], characters: [WANO1], life: [V.c4] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'life')).toHaveLength(1);
  });
  it('only your own Characters: an opponent {Land of Wano} Character is not offered', () => {
    const g = mk({ hand: [ID] }, { characters: [WANO1] });
    play(g, ID);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });
});
