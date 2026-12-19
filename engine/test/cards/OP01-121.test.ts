/** OP01-121 Yamato: also named [Kouzuki Oden]; [Double Attack]; [Banish]. */
import { describe, expect, it } from 'vitest';
import { endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'OP01-121';
const TOKI = 'OP02-031'; // gains [Blocker] while you have a [Kouzuki Oden] Character

describe('OP01-121 Yamato', () => {
  it('has [Double Attack] and [Banish]', () => {
    const g = game({ leader: PLAIN_PURPLE, characters: [ID] }, { leader: PLAIN_BLUE });
    const k = g.card(g.find('p1', 'characters', ID)).keywords;
    expect(k).toContain('Double Attack');
    expect(k).toContain('Banish');
  });

  it('is treated as a [Kouzuki Oden] Character for a name check (OP02-031 Toki gains [Blocker])', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [TOKI, ID] },
      { leader: PLAIN_BLUE },
    );
    expect(g.card(g.find('p1', 'characters', TOKI)).keywords).toContain('Blocker');
  });

  it('control: without a [Kouzuki Oden] Character Toki has no [Blocker]', () => {
    const g = game({ leader: PLAIN_PURPLE, characters: [TOKI, V.c1] }, { leader: PLAIN_BLUE });
    expect(g.card(g.find('p1', 'characters', TOKI)).keywords).not.toContain('Blocker');
  });

  it('[Double Attack] and [Banish]: an unblocked hit on the Leader trashes 2 Life cards, none go to the hand', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_BLUE, life: [V.c1, V.c2, V.c3] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expect(g.zone('p2', 'life')).toHaveLength(1);
    expect(g.zone('p2', 'trash')).toHaveLength(2);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });
});
