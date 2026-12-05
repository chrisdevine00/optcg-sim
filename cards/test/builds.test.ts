/**
 * Deck names (owner, 2026-12-04): what a list is built for, read from the cards that set it apart
 * from the Leader's other lists (cards/src/builds.ts), and the labels stored in the two meta files.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildsOf, builtFor, mainRole, ownCards, ownWords, roleOf } from '../src/builds.ts';
import { labelBuilds, type MetaFile } from '../scripts/meta.ts';
import { readSnapshot } from '../scripts/update.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const snapshot = readSnapshot(join(ROOT, 'cards/data'))!;
const lookup = (id: string) => snapshot.get(id);
const card = (id: string) => snapshot.get(id)!;
const list = (...rows: [number, string][]) => rows.map(([count, id]) => ({ id, count }));

describe('roleOf: what a card mainly does, from its text', () => {
  it.each([
    ['EB01-059', 'removal'], // Kingdom Come: K.O. up to 1 of your opponent's Characters
    ['OP06-058', 'removal'], // Gravity Blade Raging Tiger: Characters to the bottom of the deck
    ['OP17-065', 'tempo'], // Queen: opponent's Characters cannot attack
    ['EB05-028', 'hand'], // Boa Hancock: they trash 4 cards from their hand
    ['EB02-035', 'ramp'], // Sanji & Pudding: add a DON!! card from the DON!! deck
    ['OP09-069', 'flow'], // Trafalgar Law: look at 4 cards
    ['OP07-064', 'defence'], // Sanji: Blocker, 2000 Counter
  ] as const)('%s is %s', (id, role) => {
    expect(roleOf(card(id))).toBe(role);
  });

  it('a card that K.O.s your own Stage is not removal', () => {
    // Zambai: "You may K.O. 1 of your Stages ... gains [Rush]".
    expect(roleOf(card('OP18-066'))).not.toBe('removal');
  });
});

describe('buildsOf: one label per list, unique within a Leader', () => {
  const core = list([4, 'EB02-017'], [4, 'ST18-004'], [4, 'OP18-061']);

  it('a single list is Standard', () => {
    const [b] = buildsOf([core], lookup);
    expect(b!.label).toBe('Standard');
    expect(builtFor(b!.own, 1)).toBe('The only list on record for this Leader.');
  });

  it('lists within four cards of each other are Standard, told apart by a card', () => {
    const a = [...core, ...list([2, 'OP09-069'])];
    const b = [...core, ...list([2, 'OP18-066'])];
    const labels = buildsOf([a, b], lookup).map((x) => x.label);
    expect(labels).toEqual(['Standard', 'Standard · Zambai']);
  });

  it('a list whose own cards mostly share a role is named for the role', () => {
    const removal = [...core, ...list([4, 'EB01-059'], [4, 'OP06-058'], [1, 'OP09-069'])];
    const other = [...core, ...list([4, 'OP18-066'], [4, 'OP18-072'], [1, 'OP18-034'])];
    const [b] = buildsOf([removal, other], lookup);
    expect(b!.label).toBe('Removal tech');
    expect(mainRole(b!.own)).toBe('removal');
    expect(builtFor(b!.own, 2)).toMatch(
      /^Most of its own cards remove the opponent’s Characters\./,
    );
  });

  it('any other list is named for the card that is its alone', () => {
    const mixed = [...core, ...list([4, 'OP18-066'], [3, 'OP17-065'], [2, 'OP09-069'])];
    const other = [...core, ...list([4, 'EB01-059'], [4, 'OP06-058'], [1, 'OP09-069'])];
    const [b] = buildsOf([mixed, other], lookup);
    expect(b!.label).toBe('Zambai package');
  });

  it('counts only the copies above what every list runs', () => {
    const a = [...core, ...list([4, 'OP18-066'])];
    const b = [...core, ...list([1, 'OP18-066'], [3, 'OP09-069'])];
    const [own] = ownCards([a, b], lookup);
    expect(own).toHaveLength(1);
    expect(own![0]).toMatchObject({ id: 'OP18-066', count: 3, alone: 3 });
    expect(ownWords(own!)).toBe('3 Zambai');
  });

  it('two own cards with one name are told apart by their numbers', () => {
    const a = [...core, ...list([2, 'EB02-061'], [3, 'OP18-118'])];
    const [own] = ownCards([a, core], lookup);
    expect(ownWords(own!)).toBe('3 Monkey.D.Luffy (OP18-118), 2 Monkey.D.Luffy (EB02-061)');
  });
});

describe('the meta files carry their labels', () => {
  it.each(['docs/research/meta-lists.json', 'ai/test/fixtures/meta-lists.pinned.json'])(
    '%s: every list has a current, unique label (npm run meta:builds)',
    (rel) => {
      const meta = JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as MetaFile;
      const fresh = labelBuilds(structuredClone(meta), lookup);
      for (const [i, a] of meta.archetypes.entries()) {
        const labels = a.lists.map((l) => l.build);
        expect(labels, a.id).toEqual(fresh.archetypes[i]!.lists.map((l) => l.build));
        expect(new Set(labels).size, `${a.id}: unique`).toBe(labels.length);
        for (const l of labels) {
          expect(l, a.id).toBeTruthy();
          expect(l!.length, `${a.id}: ${l}`).toBeLessThanOrEqual(48);
        }
      }
    },
  );
});
