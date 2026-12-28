/**
 * The official starter decks (docs/research/starter-decks.json, decks/starter*.ts): each is a whole
 * deck of cards we have, says where its list comes from, and is checked as it is sold.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { automation, playsFully, SCRIPTED_IDS, type Card } from '@optcg/cards';
import { deckErrors, deckIssues } from '@optcg/engine';
import { beforeAll, describe, expect, it } from 'vitest';
import file from '../../docs/research/starter-decks.json';
import { finderRows } from '../src/decks/DeckFinder.tsx';
import { copyOf, inStandard, standardWords } from '../src/decks/legality.ts';
import { STARTER_DECKS } from '../src/decks/starter-data.ts';
import { loadStarters, startersState } from '../src/decks/starter.ts';
import { deckChoices } from '../src/friends/DeckPick.tsx';
import { checkSetupDeck } from '../src/play/setup/check.ts';
import { DECKS, deckById, deckFormat, TUTORIAL_DECKS } from '../src/play/setup/decks.ts';

const dir = fileURLToPath(new URL('../../cards/data/sets/', import.meta.url));
const cards = new Map<string, Card>();
const products = new Map<string, string>();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const j = JSON.parse(readFileSync(dir + f, 'utf8')) as {
    set: { code: string; name: string };
    cards: Card[];
  };
  if (j.set.code.startsWith('ST-')) products.set(j.set.code, j.set.name);
  for (const c of j.cards) cards.set(c.id, c);
}
const lookup = (id: string) => cards.get(id);
const byId = (id: string) => STARTER_DECKS.find((d) => d.id === id)!;

beforeAll(loadStarters);

describe('the starter deck file', () => {
  it('has every starter deck set of the card data, or says which is missing and why', () => {
    const have = file.decks.map((d) => d.set);
    const missing = file.missing.map((d) => d.set);
    expect([...have, ...missing].sort()).toEqual([...products.keys()].sort());
    expect(new Set(have).size).toBe(have.length);
    expect(missing).toEqual(['ST-36']);
    for (const m of file.missing) expect(m.why).not.toBe('');
  });

  it.each(file.decks.map((d) => [d.set, d] as const))(
    '%s: names, Leaders and sources',
    (set, d) => {
      expect(d.product).toBe(products.get(set));
      expect(d.leaders.length).toBeGreaterThan(0);
      for (const l of d.leaders) {
        const c = lookup(l.id)!;
        expect([c.category, c.name, c.colors]).toEqual(['Leader', l.name, l.colors]);
      }
      expect(d.sources.length).toBeGreaterThan(0);
      for (const u of d.sources) expect(u).toMatch(/^https:\/\//);
    },
  );
});

describe('the starter decks as options', () => {
  it.each(STARTER_DECKS.map((d) => [d.id, d] as const))(
    '%s: a Leader and 50 known cards within the copy limits, all of which play fully',
    (id, d) => {
      expect(d.spec.main).toHaveLength(50);
      const ids = [d.spec.leader, ...new Set(d.spec.main)];
      expect(ids.filter((c) => !lookup(c))).toEqual([]);
      // The rules of the game alone: size, copies, colors, the Leader's own rule.
      expect(deckIssues(d.spec, lookup, 'free')).toEqual([]);
      expect(ids.filter((c) => !playsFully(automation(lookup(c)!, SCRIPTED_IDS)))).toEqual([]);
      // Setup lets it be played, whatever Standard says.
      expect(checkSetupDeck(d.spec, cards, new Set(), deckFormat(id)).problems).toEqual([]);
      expect(deckById(id)).toBe(d);
    },
  );

  it('ids are unique, and one per Leader for a deck sold with several', () => {
    expect(new Set(STARTER_DECKS.map((d) => d.id)).size).toBe(STARTER_DECKS.length);
    expect(STARTER_DECKS).toHaveLength(41);
    expect(STARTER_DECKS.filter((d) => d.set === 'ST-10').map((d) => d.id)).toEqual([
      'starter:st10-ST10-001',
      'starter:st10-ST10-002',
      'starter:st10-ST10-003',
    ]);
    expect(STARTER_DECKS[0]!.set).toBe('ST-38');
    expect(startersState()).toBe('ready');
  });

  it('the decks of before keep their ids', () => {
    expect(TUTORIAL_DECKS.map((d) => d.id)).toEqual(['tutorial:st21', 'tutorial:st22']);
    expect(deckById(DECKS[0]!.id)).toBe(DECKS[0]);
  });
});

describe('Standard', () => {
  it('the words say what the engine says', () => {
    for (const d of STARTER_DECKS) {
      const ok = deckErrors(d.spec, lookup, 'standard').length === 0;
      expect(inStandard(d, cards), d.id).toBe(ok);
      expect(
        standardWords(d, cards).startsWith(ok ? 'Standard-legal.' : 'Not Standard-legal: '),
      ).toBe(true);
    }
    expect(standardWords(byId('starter:st01'), cards)).toMatch(
      /^Not Standard-legal: \d+ of its \d+ different cards have rotated out\. You can still play it here\.$/,
    );
    expect(standardWords(byId('starter:st10-ST10-001'), cards)).toContain(
      'its Leader, Trafalgar Law, is banned',
    );
    expect(standardWords(byId('starter:st38'), cards)).toBe('Standard-legal.');
  });

  it('a copy of a deck that has left Standard is an Extra Regulation deck', async () => {
    expect((await copyOf(byId('starter:st01'))).format).toBe('extra');
    expect((await copyOf(byId('starter:st38'))).format).toBeUndefined();
    expect((await copyOf(DECKS[0]!)).format).toBeUndefined();
  });
});

describe('in the lists', () => {
  const rows = finderRows([], cards, { tutorial: true, starters: STARTER_DECKS });

  it('a row has the number, the product, the Leader and the color, and says if it is not Standard-legal', () => {
    const r = rows.find((x) => x.id === 'starter:st15')!;
    expect(r).toMatchObject({
      group: 'starter',
      name: 'ST-15 · RED Edward.Newgate',
      colors: ['Red'],
      status: { text: 'Not Standard-legal' },
    });
    expect(r.sub).toContain('Edward.Newgate');
    for (const w of ['ST-15', 'ST15', 'Starter Deck 15', 'Newgate', 'Red'])
      expect(r.text).toContain(w);
    expect(rows.find((x) => x.id === 'starter:st38')!.status).toEqual({
      text: '✓ Standard-legal',
      ok: true,
    });
  });

  it('friend games offer those the agreed format allows', () => {
    const ids = (format: 'standard' | 'extra') =>
      deckChoices(format, cards, [], [], STARTER_DECKS)
        .legal.map((c) => c.row.id)
        .filter((id) => id.startsWith('starter:'));
    expect(ids('standard')).toEqual(
      STARTER_DECKS.filter((d) => inStandard(d, cards)).map((d) => d.id),
    );
    // Every one but the deck with the banned Leader.
    expect(ids('extra')).toEqual(
      STARTER_DECKS.map((d) => d.id).filter((id) => id !== 'starter:st10-ST10-001'),
    );
  });
});
