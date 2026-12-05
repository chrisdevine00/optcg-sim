/**
 * Decks to play against that the meta file does not hold (decks/extra-archetypes.ts): the official
 * Spandam list. Each is a legal Standard deck whose every card plays fully, is listed beside the
 * meta archetypes, and must be deleted once the meta file has the same Leader.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SCRIPTED_IDS, automation, playsFully, type Card } from '@optcg/cards';
import { deckIssues } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import meta from '../../docs/research/meta-lists.json';
import pinned from '../../ai/test/fixtures/meta-lists.pinned.json';
import { EXTRA_ARCHETYPES } from '../src/decks/extra-archetypes.ts';
import { trainingDeck } from '../src/decks/training.ts';
import { ARCHETYPES, DECKS, deckById } from '../src/play/setup/decks.ts';
import { opponentByLeader, opponents, playHref } from '../src/train/model.ts';
import { extraPlan, HARD_MATCHUPS, listNote } from '../src/train/plans.ts';

const dir = fileURLToPath(new URL('../../cards/data/sets/', import.meta.url));
const cards = new Map<string, Card>();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')))
  for (const c of (JSON.parse(readFileSync(dir + f, 'utf8')) as { cards: Card[] }).cards)
    cards.set(c.id, c);
const lookup = (id: string) => cards.get(id);

describe('extra archetypes', () => {
  it('the official Spandam list is one of them', () => {
    expect(EXTRA_ARCHETYPES.map((a) => [a.id, a.leaderId])).toEqual([
      ['OP18-079-spandam', 'OP18-079'],
    ]);
  });

  it.each(EXTRA_ARCHETYPES.flatMap((a) => a.lists.map((l, i) => [`${a.id}#${i + 1}`, l] as const)))(
    '%s is 50 cards, legal in Standard, and every card plays fully',
    (_id, l) => {
      const main = l.main.flatMap((c) => Array.from({ length: c.count }, () => c.id));
      expect(main).toHaveLength(50);
      expect(deckIssues({ leader: l.leader, main }, lookup, 'standard')).toEqual([]);
      const ids = [l.leader, ...new Set(main)];
      expect(ids.filter((id) => !lookup(id))).toEqual([]);
      expect(ids.filter((id) => !playsFully(automation(lookup(id)!, SCRIPTED_IDS)))).toEqual([]);
      expect(l.url).toMatch(/^https:\/\//);
    },
  );

  it('none is a Leader the meta file already has (delete the entry when one arrives)', () => {
    for (const file of [meta, pinned]) {
      const leaders = (file as unknown as { archetypes: { leaderId: string }[] }).archetypes.map(
        (a) => a.leaderId,
      );
      for (const x of EXTRA_ARCHETYPES) expect(leaders, x.id).not.toContain(x.leaderId);
    }
  });

  it('they are playable decks and opponents on the Train page, with no meta share', () => {
    expect(ARCHETYPES.some((a) => a.id === 'OP18-079-spandam')).toBe(true);
    const option = deckById('OP18-079-spandam#1')!;
    expect(option.title).toBe('Spandam · Official list');
    expect(option.spec.main).toHaveLength(50);
    expect(DECKS).toContain(option);

    const franky = trainingDeck('training:franky-base')!;
    const opp = opponentByLeader(franky, 'OP18-079')!;
    expect(opp).toMatchObject({ extra: true, hard: true, pending: true, share: 0, lists: 1 });
    expect(playHref(franky, opp, 'pirate', 0)).toContain('p2=OP18-079-spandam%231');
    // Every meta archetype is not extra.
    expect(
      opponents(franky)
        .filter((o) => o.extra)
        .map((o) => o.leaderId),
    ).toEqual(['OP18-079']);
  });

  it('Franky has a plan against it, and the tech list a note', () => {
    expect(HARD_MATCHUPS['OP18-021-franky']).toEqual(['OP17-039', 'OP18-079', 'OP18-060']);
    expect(extraPlan('OP18-021-franky', 'OP18-079')).toMatch(/Buster Call OP18-117/);
    expect(listNote('training:franky-trigger', 'OP18-079')).toMatch(/Nola OP15-069/);
    const tech = trainingDeck('training:franky-trigger')!;
    const count = (id: string) => tech.main.find(([, c]) => c === id)?.[0] ?? 0;
    expect([count('OP15-069'), count('OP18-118'), count('OP18-031'), count('OP09-069')]).toEqual([
      2, 4, 1, 0,
    ]);
  });
});
