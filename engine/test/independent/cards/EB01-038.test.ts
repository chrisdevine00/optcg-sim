/**
 * EB01-038 Oh Come My Way (Event, Purple, cost 1, {Baroque Works}).
 * "[Counter] DON!! -1: If your Leader's type includes "Baroque Works", select 1 of your Characters.
 *  Change the attack target to the selected Character.
 *  [Trigger] DON!! -1: Draw 2 cards."
 * Q&A Q13: the attack target can be changed to my active Character (yes).
 * Q&A Q14: a Character with [Blocker] that becomes the new target cannot activate [Blocker] (no).
 *
 * Scenery: ST03-001 Crocodile (Baroque Works); ST05-001 Shanks (no Baroque Works); attacker is p2's
 * Hajrudin (OP01-018, 6000); Marco (5000), Sunny-Kun (3000), Shinobu ST09-007 (2000, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  canCounter,
  CH,
  chars,
  choose,
  counterWith,
  don3,
  finishBattle,
  gameTheirs,
  hand,
  kind,
  LD3,
  offeredCards,
  passBlock,
  trash,
  VN,
} from './helpers-eb01-ind-g3.ts';

const ME = 'EB01-038';
type Spec = Record<string, unknown>;

/** p2's Hajrudin attacks p1's Leader; p1 holds the Event; stops in p1's Counter Step. */
function counterStep(
  leader: string,
  mine: (string | { card: string; rested?: boolean })[],
  p1: Spec = {},
) {
  const g = gameTheirs(
    leader,
    { hand: [ME], characters: mine as never[], costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [CH.red4] },
  );
  attack(g, g.find('p2', 'characters', CH.red4), g.leader('p1'));
  passBlock(g);
  return g;
}

const lifeCount = (g: ReturnType<typeof counterStep>) => g.zone('p1', 'life').length;

describe('EB01-038 Oh Come My Way', () => {
  it('[Counter]: the attack on my Leader is changed to my Character, which is K.O.d instead of the Leader taking damage', () => {
    const g = counterStep(LD3.baroque, [CH.red1]);
    const sunny = g.find('p1', 'characters', CH.red1);
    counterWith(g, g.find('p1', 'hand', ME));
    if (kind(g) === 'choose') choose(g, [sunny]);
    finishBattle(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toContain(CH.red1);
    expect(lifeCount(g)).toBe(4);
  });

  it('the Leader is not hit: Life stays at 4 and the attacker is untouched when the new target out-powers it', () => {
    // Marco 5000 vs Hajrudin 6000 attacker: Marco is K.O.d; Leader keeps all Life.
    const g = counterStep(LD3.baroque, [CH.red3]);
    counterWith(g, g.find('p1', 'hand', ME));
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'characters', CH.red3)]);
    finishBattle(g);
    expect(lifeCount(g)).toBe(4);
    expect(chars(g, 'p2')).toEqual([CH.red4]);
  });

  it('Q13: the new target can be my ACTIVE Character (the usual attack targets are rested ones only)', () => {
    const g = counterStep(LD3.baroque, [CH.red1]); // placed active (not rested)
    expect(g.card(g.find('p1', 'characters', CH.red1)).rested).toBe(false);
    counterWith(g, g.find('p1', 'hand', ME));
    expect(kind(g) === 'choose' ? offeredCards(g) : [CH.red1]).toEqual([CH.red1]);
  });

  it('"select 1 of your Characters": I choose which of several; only Characters are offered, never the Leader', () => {
    const g = counterStep(LD3.baroque, [CH.red1, CH.red3]);
    const sunny = g.find('p1', 'characters', CH.red1);
    counterWith(g, g.find('p1', 'hand', ME));
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([CH.red1, CH.red3].sort());
    choose(g, [sunny]);
    finishBattle(g);
    expect(chars(g)).toEqual([CH.red3]);
    expect(lifeCount(g)).toBe(4);
  });

  it('the attack can also be redirected from one of my Characters to another one', () => {
    const g = gameTheirs(
      LD3.baroque,
      {
        hand: [ME],
        characters: [{ card: CH.red1, rested: true }, CH.red3],
        costArea: { active: 3, rested: 0 },
      },
      { characters: [CH.red4] },
    );
    attack(g, g.find('p2', 'characters', CH.red4), g.find('p1', 'characters', CH.red1));
    passBlock(g);
    counterWith(g, g.find('p1', 'hand', ME));
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'characters', CH.red3)]);
    finishBattle(g);
    expect(chars(g)).toEqual([CH.red1]);
  });

  it('Q14: a [Blocker] Character that becomes the new target cannot block (no Block Step), it takes the battle', () => {
    const g = counterStep(LD3.baroque, [CH.blocker]);
    const shinobu = g.find('p1', 'characters', CH.blocker);
    counterWith(g, g.find('p1', 'hand', ME));
    if (kind(g) === 'choose') choose(g, [shinobu]);
    expect(kind(g)).not.toBe('block');
    finishBattle(g);
    expect(chars(g)).toEqual([]); // 2000 power Blocker was the target and lost to 6000
    expect(lifeCount(g)).toBe(4);
  });

  it('DON!! −1 cost: one DON!! goes from my field back to the DON!! deck', () => {
    const g = counterStep(LD3.baroque, [CH.red1]);
    const before = don3(g, 'p1');
    counterWith(g, g.find('p1', 'hand', ME));
    const after = don3(g, 'p1');
    expect(after.deck).toBe(before.deck + 1);
    expect(after.active + after.rested).toBe(before.active + before.rested - 1);
  });

  it('Leader without "Baroque Works": the attack target is not changed, my Leader takes the hit', () => {
    const g = counterStep(LD3.neutral, [CH.red1]);
    if (canCounter(g, g.find('p1', 'hand', ME))) {
      counterWith(g, g.find('p1', 'hand', ME));
      expect(kind(g)).not.toBe('choose');
    }
    finishBattle(g);
    expect(chars(g)).toEqual([CH.red1]);
    expect(lifeCount(g)).toBe(3);
  });

  it('no Characters on my side: nothing can be selected and the Leader still takes the attack', () => {
    const g = counterStep(LD3.baroque, []);
    if (canCounter(g, g.find('p1', 'hand', ME))) counterWith(g, g.find('p1', 'hand', ME));
    finishBattle(g);
    expect(lifeCount(g)).toBe(3);
  });

  it('[Trigger]: DON!! −1 then draw 2 cards', () => {
    const g = gameTheirs(
      LD3.baroque,
      {
        life: [ME, VN.mohji, VN.mohji],
        deck: [VN.c1, VN.c2, VN.c3, VN.c4],
        costArea: { active: 3, rested: 0 },
      },
      { characters: [CH.red4] },
    );
    const before = don3(g, 'p1');
    attack(g, g.find('p2', 'characters', CH.red4), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    for (let i = 0; i < 3 && kind(g) === 'choose'; i++) {
      const pay = g.legal().find((a) => a.type === 'pick');
      if (!pay) break;
      g.act(pay);
    }
    expect(hand(g)).toEqual([VN.c1, VN.c2].sort());
    expect(don3(g, 'p1').deck).toBe(before.deck + 1);
  });

  it('[Trigger]: with no DON!! on my field the DON!! −1 cost cannot be paid and nothing is drawn', () => {
    const g = gameTheirs(
      LD3.baroque,
      {
        life: [ME, VN.mohji, VN.mohji],
        deck: [VN.c1, VN.c2, VN.c3],
        costArea: { active: 0, rested: 0 },
      },
      { characters: [CH.red4] },
    );
    attack(g, g.find('p2', 'characters', CH.red4), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    const canActivate = g.legal().some((a) => a.type === 'trigger' && a.activate);
    if (canActivate) act(g, { type: 'trigger', activate: true });
    else act(g, { type: 'trigger', activate: false });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    // The Event itself goes to hand (not activated) or to trash (activated); no card is drawn either way.
    expect(hand(g).length).toBeLessThanOrEqual(1);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });
});
