/** OP01-044 Shachi. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, play } from './helpers.ts';
import { canPick, inert, mk, PENGUIN, SHACHI_PENGUIN, V } from './helpers-op01g2.ts';
import { canBlockWith } from './helpers-a09g1.ts';

const ID = 'OP01-044';
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP01-044 Shachi', () => {
  it('[On Play] with no [Penguin] on your field: plays up to 1 [Penguin] from your hand', () => {
    const g = mk({ hand: [ID, PENGUIN, V.c1] });
    inert(g, PENGUIN);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', PENGUIN))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', PENGUIN)]);
    expect(chars(g)).toEqual([ID, PENGUIN]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID, PENGUIN] });
    play(g, ID);
    none(g);
    expect(chars(g)).toEqual([ID]);
  });

  it('if you do have [Penguin] on the field nothing is played (the [On Play] does nothing)', () => {
    const g = mk({ hand: [ID, PENGUIN], characters: [PENGUIN] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(chars(g)).toEqual([PENGUIN, ID]);
    expect(hand(g, 'p1')).toEqual([PENGUIN]);
  });

  it('QA-OP01 Q99: [Shachi & Penguin] is another name: it does not count as [Penguin] and cannot be played', () => {
    const g = mk({ hand: [ID, PENGUIN, SHACHI_PENGUIN], characters: [SHACHI_PENGUIN] });
    inert(g, PENGUIN, SHACHI_PENGUIN);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', PENGUIN))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', SHACHI_PENGUIN))).toBe(false);
    pick(g, [g.find('p1', 'hand', PENGUIN)]);
    expect(chars(g)).toEqual([SHACHI_PENGUIN, ID, PENGUIN]);
  });

  it('with no [Penguin] in hand the pick is asked at max 0', () => {
    const g = mk({ hand: [ID, V.c1] });
    play(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
  });

  it('[Blocker]: can block an attack on your Leader', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] }, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});
