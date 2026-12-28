/** EB06-045 Nami (preview). */
import { describe, expect, it } from 'vitest';
import {
  dec,
  game,
  hand,
  option,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'EB06-045';
/** A {Straw Hat Crew} Leader. */
const SHC_LEADER = 'OP01-001';
/** 1000-power Characters: [Gaimon], and another [Nami]. */
const P1000 = 'EB02-012';
const NAMI = 'OP09-050';
/** A cost 5 vanilla. */
const COST5 = 'EB02-001';

const mk = (leader: string, inTrash: string[]) =>
  game(
    { leader, hand: [ID], trash: inTrash, costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('EB06-045 Nami', () => {
  it('first option: plays 1000-power Characters from your trash, never a [Nami]', () => {
    const g = mk(SHC_LEADER, [P1000, NAMI, V.c1]);
    play(g, ID);
    option(g, '0');
    expect(canPick(g, g.find('p1', 'trash', P1000))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', NAMI))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false); // 3000 power
    pick(g, [g.find('p1', 'trash', P1000)]);
    expect(chars(g)).toContain(P1000);
  });

  it('second option: adds up to 3 Characters of cost 4 or less from your trash to your hand', () => {
    const g = mk(SHC_LEADER, [V.c1, V.c2, V.c4, COST5]);
    play(g, ID);
    option(g, '1');
    expect(canPick(g, g.find('p1', 'trash', COST5))).toBe(false);
    pick(
      g,
      [V.c1, V.c2, V.c4].map((c) => g.find('p1', 'trash', c)),
    );
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c2, V.c4].sort());
    expect(trash(g, 'p1')).toEqual([COST5]);
  });

  it('does nothing without a {Straw Hat Crew} Leader', () => {
    const g = mk(PLAIN_PURPLE, [P1000, V.c1]);
    play(g, ID);
    expect(chars(g)).toEqual([ID]);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(trash(g, 'p1')).toEqual([P1000, V.c1]);
  });
});
