/**
 * Decks to play against that the meta file does not hold (owner, 2026-12-05: "Two difficult
 * matchups for Franky are Spandam and Buggy", then the official Spandam list as research).
 *
 * `docs/research/meta-lists.json` is rewritten weekly from tournament top 8s, and the AI's prior
 * and the drill banks read it, so a list that has no top-8 result never goes there. An entry here
 * has the same shape as an archetype of that file, a meta share of 0 and no guide; Setup, `/train`
 * and a matchup page list it beside the meta archetypes. When a top-8 list of the same archetype
 * arrives in the meta file, delete the entry (`app/test/extra-archetypes.test.ts` fails until then).
 *
 * The data is `docs/research/extra-lists.json`, so the AI reads the same lists for its guess at such
 * an opponent's hidden cards (`ai/src/knowledge.ts`): Bandai's recommended Spandam deck, read from
 * the official page on 2026-12-05, not a tournament result.
 */
import extra from '../../../docs/research/extra-lists.json';

export interface ExtraArchetype {
  id: string;
  leaderId: string;
  name: string;
  colors: ('Red' | 'Green' | 'Blue' | 'Purple' | 'Black' | 'Yellow')[];
  metaShare: 0;
  guidePending: true;
  lists: {
    event: string;
    date: string;
    placing: string;
    url: string;
    leader: string;
    build: string;
    main: { id: string; count: number }[];
  }[];
}

export const EXTRA_ARCHETYPES = (extra as unknown as { archetypes: ExtraArchetype[] })
  .archetypes as readonly ExtraArchetype[];
