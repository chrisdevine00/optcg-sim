/** OP06-026 Koushirou. */
import { describe, expect, it } from 'vitest';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, payDon, pick, play, V } from './helpers.ts';
import { canHit, canPick, finishBattle } from './helpers-w4sb.ts';

const ID = 'OP06-026';
/** A <Slash> vanilla with a cost of 5. V.c1 and V.c3 are <Slash>, V.c2 is <Strike>. */
const SLASH5 = 'EB05-015';

const mk = () =>
  game(
    {
      leader: PLAIN_PURPLE,
      hand: [ID],
      characters: [
        { card: V.c1, rested: true },
        { card: SLASH5, rested: true },
        { card: V.c2, rested: true },
        V.c3,
      ],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [{ card: V.c4, rested: true }] },
  );
type G = ReturnType<typeof mk>;
const playIt = (g: G) => {
  play(g, ID);
  payDon(g);
};
const rival = (g: G) => g.find('p2', 'characters', V.c4);

describe('OP06-026 Koushirou', () => {
  it('[On Play]: only a <Slash> Character with a cost of 4 or less may be set active', () => {
    const g = mk();
    playIt(g);
    expect(dec(g)?.kind).toBe('choose');
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SLASH5))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(false);
  });

  it('Q12: then no Leader or Character of yours can attack the Leader, the one set active included; a rested Character still can be attacked', () => {
    const g = mk();
    playIt(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    const c1 = g.find('p1', 'characters', V.c1);
    expect(canHit(g, c1, g.leader('p2'))).toBe(false);
    expect(canHit(g, g.find('p1', 'characters', V.c3), g.leader('p2'))).toBe(false);
    expect(canHit(g, g.leader('p1'), g.leader('p2'))).toBe(false);
    expect(canHit(g, c1, rival(g))).toBe(true);
    expect(canHit(g, g.leader('p1'), rival(g))).toBe(true);
  });

  it('the restriction applies when nothing is set active ("up to 1"), and ends with the turn', () => {
    const g = mk();
    playIt(g);
    g.act({ type: 'done' });
    expect(canHit(g, g.leader('p1'), g.leader('p2'))).toBe(false);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(canHit(g, g.leader('p1'), g.leader('p2'))).toBe(true);
  });

  it('Q13: it can be activated after you have already attacked the Leader', () => {
    const g = mk();
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c3), target: g.leader('p2') });
    finishBattle(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.life('p2')).toBe(2);
    playIt(g);
    expect(dec(g)?.kind).toBe('choose');
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(false);
    expect(canHit(g, g.find('p1', 'characters', V.c3), g.leader('p2'))).toBe(false);
  });
});
