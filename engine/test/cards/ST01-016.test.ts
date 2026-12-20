/** ST01-016 Diable Jambe. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { game, passBlock, PLAIN_BLUE, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'ST01-016';
const B3 = 'OP02-038'; // [Blocker], cost 3
const B4 = 'OP04-067'; // [Blocker], cost 4
const SHC = 'ST01-004'; // {Straw Hat Crew}
const canBlock = (g: ReturnType<typeof game>, blocker: string) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

describe('ST01-016 Diable Jambe', () => {
  const main = () =>
    game(
      {
        leader: 'ST04-001',
        hand: [ID],
        characters: [SHC, V.c3],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [B3] },
    );

  it('[Main]: only a {Straw Hat Crew} Leader or Character can be selected', () => {
    const g = main();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', SHC))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false); // ST04-001 is not {Straw Hat Crew}
  });

  it('Q12: the selected Character cannot be blocked this turn; another attacker can', () => {
    const g = main();
    play(g, ID);
    pick(g, [g.find('p1', 'characters', SHC)]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', SHC), target: g.leader('p2') });
    expect(canBlock(g, g.find('p2', 'characters', B3))).toBe(false);
    passBlock(g);
    g.act({ type: 'endCounter' });
    while (g.decider === 'p2') g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c3), target: g.leader('p2') });
    expect(canBlock(g, g.find('p2', 'characters', B3))).toBe(true);
  });

  it('"up to 1": selecting nothing locks no Blocker', () => {
    const g = main();
    play(g, ID);
    g.act({ type: 'done' });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', SHC), target: g.leader('p2') });
    expect(canBlock(g, g.find('p2', 'characters', B3))).toBe(true);
  });

  describe('[Trigger]', () => {
    it("K.O. up to 1 of your opponent's [Blocker] Characters with a cost of 3 or less (boundary)", () => {
      const g = trigGame(ID, {}, [B3, B4, V.c1]);
      g.act({ type: 'trigger', activate: true });
      expect(canPick(g, g.find('p2', 'characters', B3))).toBe(true);
      expect(canPick(g, g.find('p2', 'characters', B4))).toBe(false);
      expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
      pick(g, [g.find('p2', 'characters', B3)]);
      expect(cardsOf(g, 'p2', 'characters')).not.toContain(B3);
    });

    it('Q13: a Character that only has the word [Blocker] in its text (ST01-012) is not a target', () => {
      const g = trigGame(ID, {}, ['ST01-012']);
      g.act({ type: 'trigger', activate: true });
      expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
      expect(cardsOf(g, 'p2', 'characters')).toContain('ST01-012');
    });

    // Mods are planted before the attack: p2 attacks p1 (turn 4), p1's top Life card is this Event.
    const planted = (card: string, kinds: ('grant' | 'negate')[]) => {
      const g = game(
        { leader: 'ST04-001', life: [ID, V.c1] },
        { leader: PLAIN_BLUE, characters: [V.c7, card] },
        { turn: 4, activePlayer: 'p2' },
      );
      const c = g.find('p2', 'characters', card);
      for (const kind of kinds) {
        g.state = applyOp(g.state, {
          op: 'modifier',
          mod: {
            kind,
            target: c,
            ...(kind === 'grant' ? { keyword: 'Blocker' } : {}),
            duration: { kind: 'thisTurn', turn: 4 },
            controller: 'p2',
          },
        }).state;
      }
      g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
      passBlock(g);
      g.act({ type: 'endCounter' });
      g.act({ type: 'trigger', activate: true });
      return { g, c };
    };

    it('Q67: a printed [Blocker] that is negated is not a target', () => {
      const { g } = planted(B3, ['negate']);
      expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    });

    it('Q68: a granted [Blocker] stays a target even when the Character is negated', () => {
      const { g, c } = planted(V.c1, ['grant', 'negate']);
      expect(canPick(g, c)).toBe(true);
    });
  });
});
