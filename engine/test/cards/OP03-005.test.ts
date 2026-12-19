/** OP03-005 Thatch. QA-OP03 Q7. */
import { describe, expect, it } from 'vitest';
import { hand, play, trash } from './helpers.ts';
import { activate, ids, mk, offeredAb, plantOn } from './helpers-op03g1.ts';

const ID = 'OP03-005';
const AB = 'activate';
const pos = (extra: object = {}) => mk({ characters: [ID], ...extra });

describe('OP03-005 Thatch', () => {
  it('[Activate: Main][Once Per Turn]: +2000 power this turn, then it is trashed at the end of the turn', () => {
    const g = pos();
    const me = g.find('p1', 'characters', ID);
    expect(g.power(me)).toBe(2000);
    activate(g, me, AB);
    expect(g.power(me)).toBe(4000);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]); // still on the field during the turn
    g.act({ type: 'endTurn' });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('once per turn: not offered a second time', () => {
    const g = pos();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    expect(offeredAb(g, me, AB)).toBe(false);
  });

  it('the trash is not a K.O.: no K.O. event, so no [On K.O.] watcher can fire', () => {
    const g = pos();
    activate(g, g.find('p1', 'characters', ID), AB);
    g.act({ type: 'endTurn' });
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
  });

  it('QA-OP03 Q7: moved to the hand during the turn and played again, the new card is not trashed at the end of the turn', () => {
    const g = pos({ hand: [] });
    activate(g, g.find('p1', 'characters', ID), AB);
    plantOn(g, g.card(g.leader('p1')).card, {
      move: {
        what: {
          from: 'characters',
          owner: 'you',
          filter: { name: 'Thatch' },
          pick: { exactly: 1 },
        },
        to: { zone: 'hand' },
      },
    });
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
    expect(hand(g, 'p1')).toEqual([ID]);
    play(g, ID);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    g.act({ type: 'endTurn' });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  const moveThatch = (g: ReturnType<typeof pos>, zone: 'hand' | 'deck') => {
    plantOn(g, g.card(g.leader('p1')).card, {
      move: {
        what: {
          from: 'characters',
          owner: 'you',
          filter: { name: 'Thatch' },
          pick: { exactly: 1 },
        },
        to: zone === 'hand' ? { zone: 'hand' } : { zone: 'deck', position: 'bottom' },
      },
    });
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
  };

  it('QA-OP03 Q7: moved once to the hand and left there, it is not trashed at the end of the turn', () => {
    const g = pos({ hand: [] });
    activate(g, g.find('p1', 'characters', ID), AB);
    moveThatch(g, 'hand');
    g.act({ type: 'endTurn' });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('QA-OP03 Q7: moved once to the deck, it is not trashed at the end of the turn', () => {
    const g = pos({ hand: [] });
    activate(g, g.find('p1', 'characters', ID), AB);
    moveThatch(g, 'deck');
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    g.act({ type: 'endTurn' });
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck').some((c) => c.card === ID)).toBe(true);
  });

  it('a rested Thatch can still be activated and is trashed at the end of the turn', () => {
    const g = pos({ characters: [{ card: ID, rested: true }] });
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    g.act({ type: 'endTurn' });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
