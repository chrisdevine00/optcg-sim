/** OP03-030 Nami. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, EB, mk, settleOrder } from './helpers-op03g2.ts';

const ID = 'OP03-030';
/** A {East Blue} Character that is not green (OP03-046 Genzo, blue) and a green non-{East Blue} one. */
const BLUE_EB = 'OP03-046';
const GREEN_OTHER = 'OP01-037';
const inDeck = (g: ReturnType<typeof mk>, c: string) =>
  g.zone('p1', 'deck').find((x) => x.card === c)!.instance;

describe('OP03-030 Nami', () => {
  it('[On Play] look at 5: takes a green {East Blue} card other than [Nami] to the hand, the rest to the bottom', () => {
    const deck = [V.c1, BLUE_EB, EB.c1, GREEN_OTHER, V.c2, V.c3, V.c4];
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, inDeck(g, EB.c1))).toBe(true);
    expect(canPick(g, inDeck(g, BLUE_EB))).toBe(false); // {East Blue}, not green
    expect(canPick(g, inDeck(g, GREEN_OTHER))).toBe(false); // green, not {East Blue}
    pick(g, [inDeck(g, EB.c1)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([EB.c1]);
    expect(
      g
        .zone('p1', 'deck')
        .map((c) => c.card)
        .slice(0, 2),
    ).toEqual([V.c3, V.c4]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
  });

  it('a card named [Nami] is excluded', () => {
    const g = mk({ hand: [ID], deck: [ID, V.c1, V.c2, V.c3, V.c4, V.c5] });
    play(g, ID);
    if (dec(g)?.kind === 'choose') expect(canPick(g, inDeck(g, ID))).toBe(false);
    while (dec(g)?.kind === 'choose' || dec(g)?.kind === 'order')
      g.act(g.legal().find((a) => a.type === 'pick' || a.type === 'done' || a.type === 'order')!);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('"up to 1": may take nothing; only the top 5 are looked at', () => {
    const g = mk({ hand: [ID], deck: [V.c1, EB.c1, V.c2, V.c3, V.c4, EB.c5] });
    play(g, ID);
    none(g);
    settleOrder(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    const h = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, EB.c1] });
    play(h, ID);
    if (dec(h)?.kind === 'choose') expect(canPick(h, inDeck(h, EB.c1))).toBe(false);
  });

  it('a green {East Blue} Event also qualifies (any card type)', () => {
    const greenEbEvent = 'OP03-038';
    const g = mk({ hand: [ID], deck: [greenEbEvent, V.c1, V.c2, V.c3, V.c4, V.c5] });
    play(g, ID);
    expect(canPick(g, inDeck(g, greenEbEvent))).toBe(true);
  });

  it('[Trigger]: plays this card', () => {
    const g = damageGame(ID, { leader: 'ST01-001', deck: [V.c1, V.c2, V.c3, V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
