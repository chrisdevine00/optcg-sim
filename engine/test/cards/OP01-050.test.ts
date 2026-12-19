/** OP01-050 Penguin. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play } from './helpers.ts';
import { canPick, inert, mk, SHACHI_PENGUIN, V } from './helpers-op01g3.ts';

const ID = 'OP01-050';
const SHACHI = 'OP01-044';
const names = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP01-050 Penguin', () => {
  it('has [Blocker] (printed)', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[On Play] if you don't have [Shachi]: plays up to 1 [Shachi] from your hand", () => {
    const g = mk({ hand: [ID, SHACHI, V.c1] });
    inert(g, SHACHI);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', SHACHI))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', SHACHI)]);
    expect(names(g)).toEqual([ID, SHACHI]);
  });

  it('with a [Shachi] already on the field nothing happens', () => {
    const g = mk({ hand: [ID, SHACHI], characters: [SHACHI] });
    inert(g, SHACHI);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(names(g)).toEqual([SHACHI, ID]);
  });

  it('QA-OP01 Q100: [Shachi & Penguin] is another name: it does not count as [Shachi] and cannot be played', () => {
    const g = mk({ hand: [ID, SHACHI_PENGUIN], characters: [SHACHI_PENGUIN] });
    play(g, ID);
    // The card on the field is not [Shachi], so the effect runs, but the card in hand is not [Shachi] either.
    expect(canPick(g, g.find('p1', 'hand', SHACHI_PENGUIN))).toBe(false);
    if (dec(g)?.kind === 'choose') none(g);
    expect(names(g)).toEqual([SHACHI_PENGUIN, ID]);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID, SHACHI] });
    inert(g, SHACHI);
    play(g, ID);
    none(g);
    expect(names(g)).toEqual([ID]);
  });
});
