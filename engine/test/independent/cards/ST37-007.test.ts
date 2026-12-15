/**
 * ST37-007 Monkey.D.Luffy (Red Character, cost 7, 9000, no Counter, {Alabasta}/{Straw Hat Crew}).
 * "[Rush] [Activate: Main] [Once Per Turn] You may trash 1 card from your hand: Negate the effect of
 *  up to 1 of your opponent's Characters with 10000 power or less during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  at,
  atMain,
  attack,
  choose,
  chooseNone,
  endBattle,
  endTurn,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  SHRINK,
  trash,
  VN,
} from './helpers-st37-38.ts';

const L = 'ST37-007';
const QUEEN = 'OP17-065'; // cost 9, 10000, [Banish]
const KAIDO = 'OP17-062'; // cost 10, 12000, [Blocker]
const FRANKY = 'OP09-072'; // cost 4, 5000, [Blocker]

function use(g: ReturnType<typeof pos>, pay: string) {
  const luffy = at(g, 'p1', 'characters', L);
  const [ability] = abilities(g, luffy);
  act(g, { type: 'activate', card: luffy, ability: ability! });
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
  // The cost: pick the card to trash if asked.
  if (kind(g) === 'choose' && offered(g).includes(pay)) choose(g, [g.find('p1', 'hand', pay)]);
}

describe('ST37-007 Luffy', () => {
  it('[Rush]: can attack on the turn it is played', () => {
    const g = pos({ hand: [L] }, {});
    const id = playFromHand(g, L);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === id)).toBe(true);
  });

  it('negates an opposing Character with 10000 power or less; 12000 is not offered', () => {
    const g = pos({ characters: [L], hand: [VN.c1] }, { characters: [QUEEN, KAIDO, FRANKY] });
    use(g, VN.c1);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([FRANKY, QUEEN].sort());
    choose(g, [at(g, 'p2', 'characters', QUEEN)]);
    expect(trash(g)).toEqual([VN.c1]);
    expect(g.card(at(g, 'p2', 'characters', QUEEN)).negated).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', KAIDO)).negated).toBeFalsy();
  });

  it('the negation ends with the turn', () => {
    const g = pos({ characters: [L], hand: [VN.c1] }, { characters: [QUEEN] });
    use(g, VN.c1);
    choose(g, [at(g, 'p2', 'characters', QUEEN)]);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', QUEEN)).negated).toBeFalsy();
  });

  it('a negated [Blocker] cannot block', () => {
    const g = pos({ characters: [L], hand: [VN.c1] }, { characters: [FRANKY] });
    use(g, VN.c1);
    choose(g, [at(g, 'p2', 'characters', FRANKY)]);
    attack(g, at(g, 'p1', 'characters', L), g.leader('p2'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
    endBattle(g);
  });

  it('uses current power: a 12000 Character at 9000 after -3000 can be negated', () => {
    const g = pos({ characters: [L], hand: [VN.c1, SHRINK.power3000] }, { characters: [KAIDO] });
    playFromHand(g, SHRINK.power3000);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', KAIDO)]);
    expect(g.power(at(g, 'p2', 'characters', KAIDO))).toBe(9000);
    use(g, VN.c1);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([KAIDO]);
  });

  it('[Once Per Turn]: not offered a second time even with cards left in hand', () => {
    const g = pos({ characters: [L], hand: [VN.c1, VN.c2] }, { characters: [QUEEN] });
    use(g, VN.c1);
    chooseNone(g);
    expect(trash(g)).toEqual([VN.c1]);
    expect(abilities(g, at(g, 'p1', 'characters', L))).toEqual([]);
  });

  it('cannot be activated with an empty hand (the cost cannot be paid)', () => {
    const g = pos({ characters: [L], hand: [] }, { characters: [QUEEN] });
    expect(abilities(g, at(g, 'p1', 'characters', L))).toEqual([]);
  });

  it('"up to 1": the target may be left empty and the card is still trashed', () => {
    const g = pos({ characters: [L], hand: [VN.c1] }, { characters: [QUEEN] });
    use(g, VN.c1);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(g.card(at(g, 'p2', 'characters', QUEEN)).negated).toBeFalsy();
  });
});
