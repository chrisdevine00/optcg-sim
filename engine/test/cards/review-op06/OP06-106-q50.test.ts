/**
 * Review m6b-OP-06 R2: the QA-OP06 PDF prints each card's label under its questions, so the
 * question "Can I use this card's [On Play] effect to add OP01-041 Kouzuki Momonosuke to my Life
 * cards?" (No) belongs to OP06-107 Kouzuki Momonosuke ("other than [Kouzuki Momonosuke]"), and the
 * question printed above it, "Do I need to reveal the card added from my hand to my Life cards?"
 * (No: face-down, without showing it), is Hiyori's. Hiyori's text has no exclusion, so OP01-041 may
 * be added; the card goes to Life face-down and the opponent is not told which card it is.
 */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { accept, game, option, pick, play, PLAIN_BLUE } from '../helpers.ts';
import { HANCOCK, MONET } from '../helpers-hancock-rosi.ts';
import { V } from '../helpers.ts';

const MOMO = 'OP01-041';

function start() {
  const g = game(
    {
      leader: HANCOCK,
      hand: ['OP06-106', MOMO],
      life: [MONET, V.c1],
      costArea: { active: 2, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  play(g, 'OP06-106');
  accept(g);
  option(g, 'top');
  return g;
}

describe('review m6b-OP-06 R2: OP06-106 Kouzuki Hiyori and the real QA-OP06 Q50', () => {
  it('OP01-041 Kouzuki Momonosuke may be added to the Life cards (Hiyori names no exclusion)', () => {
    const g = start();
    const before = g.events.length;
    pick(g, [g.find('p1', 'hand', MOMO)]);
    const top = g.zone('p1', 'life')[0]!;
    expect(top.card).toBe(MOMO);
    expect(top.faceUp).toBe(false);
    // Q50: the card is not shown to the opponent.
    const seen = JSON.stringify(projectEvents(g.events.slice(before), 'p2'));
    expect(seen).not.toContain(MOMO);
  });
});
