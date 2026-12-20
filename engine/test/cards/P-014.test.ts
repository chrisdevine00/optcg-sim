/** P-014 Koby. */
import { describe, expect, it } from 'vitest';
import { acceptTrigger, mk, trigGame, V } from './helpers-st0109g4.ts';
import { dec, endCounter, game, passBlock, PLAIN_BLUE } from './helpers.ts';

const ID = 'P-014';

describe('P-014 Koby', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[Trigger] play this card: it is put onto the field from the Life card it came with', () => {
    const g = trigGame(ID, {});
    acceptTrigger(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.life('p1')).toBe(1);
  });

  it('the [Trigger] may be declined: the card goes to the hand', () => {
    const g = trigGame(ID, {});
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
  });

  it('it can block an attack on your Leader', () => {
    const g = game(
      { leader: 'ST04-001', characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID)),
    ).toBe(true);
    passBlock(g);
    endCounter(g);
    expect(dec(g)?.kind).not.toBe('block');
  });

  it('with the Characters area full the [Trigger] play asks which Character to trash first', () => {
    const g = trigGame(ID, { characters: [V.c1, V.c1, V.c1, V.c1, V.c1] });
    acceptTrigger(g);
    expect(dec(g)?.kind).toBe('choose');
  });
});
