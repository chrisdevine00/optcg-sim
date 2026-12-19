/** OP06-043 Aramaki. */
import { describe, expect, it } from 'vitest';
import { dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, pick, V } from './helpers.ts';
import { canPick, offeredAb } from './helpers-w4sb.ts';

const ID = 'OP06-043';

const mk = (mine: string[] = [], theirs: string[] = [V.c2], cards: string[] = [V.c5]) =>
  game(
    { leader: PLAIN_BLUE, characters: [ID, ...mine], hand: cards },
    { leader: PLAIN_PURPLE, characters: theirs },
  );
type G = ReturnType<typeof mk>;
const me = (g: G) => g.find('p1', 'characters', ID);
const power = (g: G) => g.card(me(g)).power;
/** Activate, and pay the hand trash with the first card in hand. */
const use = (g: G) => {
  g.act({ type: 'activate', card: me(g), ability: 'activate' });
  if (dec(g)?.kind === 'choose' && g.zone('p1', 'hand').length)
    pick(g, [g.zone('p1', 'hand')[0]!.instance]);
};

describe('OP06-043 Aramaki', () => {
  it('has [Blocker]', () => {
    const g = mk();
    expect(g.card(me(g)).keywords).toContain('Blocker');
  });

  it("[Activate: Main]: trash 1 and place the opponent's cost-2 Character at the bottom of its owner's deck: +3000", () => {
    const g = mk();
    expect(offeredAb(g, me(g), 'activate')).toBe(true);
    use(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c2);
    expect(power(g)).toBe(11000);
  });

  it('your own Character may pay too; with one on each side you choose, and a cost-3 one is not a candidate', () => {
    const g = mk([V.c1, V.c3], [V.c2]);
    use(g);
    expect(dec(g)?.kind).toBe('choose');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(power(g)).toBe(11000);
  });

  it('Q19: not usable when neither field has a Character with a cost of 2 or less', () => {
    const g = mk([V.c3], [V.c3, V.c4]);
    expect(offeredAb(g, me(g), 'activate')).toBe(false);
  });

  it('not usable with an empty hand', () => {
    const g = mk([], [V.c2], []);
    expect(offeredAb(g, me(g), 'activate')).toBe(false);
  });

  it('[Once Per Turn]', () => {
    const g = mk([], [V.c1, V.c2], [V.c5, V.c5]);
    use(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(offeredAb(g, me(g), 'activate')).toBe(false);
  });
});
