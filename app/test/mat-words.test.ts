/** A card's own words in the bar, and why a game ended. */
import { readdirSync, readFileSync } from 'node:fs';
import { SCRIPTS, type Card, type SetFile } from '@optcg/cards';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { endReason } from '../src/play/game/ending.ts';
import { CardWords, printedEffect } from '../src/play/mat/cardWords.tsx';

const cardById = new Map<string, Card>();
const dir = new URL('../../cards/data/sets/', import.meta.url);
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile).cards)
    cardById.set(c.id, c);

const boxes = (text: string) =>
  [
    ...renderToStaticMarkup(createElement(CardWords, { text })).matchAll(
      /<span class="kwbox (\w+)">([^<]+)<\/span>/g,
    ),
  ].map((m) => [m[2], m[1]]);

describe('the printed keywords', () => {
  it('are boxes, all of them, in the printed order; a card name is not one', () => {
    expect(
      boxes('[DON!! x1] [When Attacking] [Once Per Turn] Rest up to 1 [Nami]. [Blocker]'),
    ).toEqual([
      ['DON!! x1', 'don'],
      ['When Attacking', 'timing'],
      ['Once Per Turn', 'limit'],
      ['Blocker', 'ability'],
    ]);
  });
  it('[Activate:Main] is written as on newer cards', () => {
    expect(boxes('[Activate:Main] Draw 1 card.')).toEqual([['Activate: Main', 'timing']]);
  });
});

describe('the printed line of an effect', () => {
  it('is one of the card’s own lines, or none', () => {
    let found = 0;
    for (const [id, script] of Object.entries(SCRIPTS)) {
      const card = cardById.get(id);
      if (!card) continue;
      for (const a of script.abilities) {
        const words = printedEffect(card, a.id);
        if (words === null) continue;
        found++;
        if (a.kind !== 'trigger') expect(card.effectText.split('\n'), id).toContain(words);
      }
    }
    expect(found).toBeGreaterThan(500);
  });
  it('is null for a card or an effect it does not know', () => {
    expect(printedEffect(undefined, 'x')).toBeNull();
    expect(printedEffect(cardById.get('OP01-016'), 'nothing')).toBeNull();
  });
});

describe('why a game ended', () => {
  it.each([
    [{ winner: 'p1', reason: 'deck out' }, 'No cards left in the deck'],
    [{ winner: 'p1', reason: 'concede' }, 'Conceded'],
    [{ winner: 'p1', reason: 'card effect' }, 'Won by a card'],
    [{ winner: 'p1', reason: 'life' }, 'Leader hit at 0 Life'],
  ])('%j', (r, words) => expect(endReason(r as Parameters<typeof endReason>[0])).toBe(words));
});
