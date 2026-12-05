/**
 * Decks to play against that the meta file does not hold (owner, 2026-12-05: "Two difficult
 * matchups for Franky are Spandam and Buggy", then the official Spandam list as research).
 *
 * `docs/research/meta-lists.json` is rewritten weekly from tournament top 8s, and the AI's prior
 * and the drill banks read it, so a list that has no top-8 result never goes there. An entry here
 * has the same shape as an archetype of that file, a meta share of 0 and no guide; Setup, `/train`
 * and a matchup page list it beside the meta archetypes. When a top-8 list of the same archetype
 * arrives in the meta file, delete the entry here (`app/test/extra-archetypes.test.ts` fails until
 * then).
 */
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

export const EXTRA_ARCHETYPES: readonly ExtraArchetype[] = [
  {
    id: 'OP18-079-spandam',
    leaderId: 'OP18-079',
    name: 'Spandam',
    colors: ['Black', 'Yellow'],
    metaShare: 0,
    guidePending: true,
    lists: [
      {
        // Bandai's recommended deck, read from the official page on 2026-12-05. Not a tournament
        // result: the page gives no record.
        event: 'Official recommended deck',
        date: '2026-12-04',
        placing: 'Recommended',
        url: 'https://en.onepiece-cardgame.com/feature/deck/deck_120.php',
        leader: 'OP18-079',
        build: 'Official list',
        main: [
          { id: 'OP18-105', count: 4 }, // Spandam
          { id: 'OP18-108', count: 4 }, // Funkfreed
          { id: 'OP18-110', count: 4 }, // Blueno
          { id: 'OP17-109', count: 4 }, // Charlotte Pudding
          { id: 'EB04-058', count: 4 }, // Borsalino
          { id: 'OP18-109', count: 2 }, // Fukurou
          { id: 'OP18-100', count: 4 }, // Kalifa
          { id: 'OP18-103', count: 4 }, // Jabra
          { id: 'OP18-098', count: 1 }, // Onigumo
          { id: 'OP18-099', count: 4 }, // Kaku
          { id: 'OP18-104', count: 1 }, // Strawberry
          { id: 'OP18-106', count: 1 }, // Doberman
          { id: 'OP18-111', count: 1 }, // Momonga
          { id: 'OP18-112', count: 1 }, // Yamakaji
          { id: 'OP16-119', count: 3 }, // Marshall.D.Teach
          { id: 'OP18-113', count: 4 }, // Rob Lucci
          { id: 'OP18-116', count: 2 }, // Iron Body Empty Tree
          { id: 'OP18-117', count: 2 }, // Buster Call
        ],
      },
    ],
  },
];
