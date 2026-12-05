/**
 * The owner's training decks (2026-11-30): the lists they plan to play, shipped with the app so
 * they can be picked in Setup, copied in Decks and practised against the meta on `/train`.
 *
 * They are not tournament lists and never go in `docs/research/meta-lists.json`: `meta:update`
 * replaces an archetype's lists when a top-8 arrives, and the AI's prior and the drill banks read
 * that file. `from` and `note` restate the owner's own description of each list.
 * `app/test/training-decks.test.ts` keeps every list legal in Standard and fully automated.
 */
import type { DeckSpec } from '@optcg/engine';

export interface TrainingDeck {
  /** `training:<slug>`: the deck id in Setup and in `/play?p1=`. */
  id: string;
  /** The Leader and what the list is built for (decks/names.ts), written by hand. */
  name: string;
  leader: string;
  /** The meta archetype this list belongs to: its guide, playbook and drills apply. */
  archetypeId: string;
  /** Where the list comes from, in the owner's words. */
  from: string;
  /** What is different about it. */
  note: string;
  url: string;
  main: readonly (readonly [count: number, id: string])[];
}

const FRANKY = 'OP18-021';
const FRANKY_ARCH = 'OP18-021-franky';
const LUFFY = 'EB02-010';
const LUFFY_ARCH = 'EB02-010-luffy-gp';

/** The 16 Stages and 4 Gum-Gum Giant every Franky list ends with. */
const FRANKY_TAIL = [
  [4, 'OP09-078'], // Gum-Gum Giant
  [4, 'OP18-075'], // Thousand Sunny
  [4, 'OP18-076'], // Shark Submerge 3
  [4, 'OP18-077'], // White Hobby Horse 1
  [4, 'OP18-078'], // Mini-Merry
] as const;
/** Nami, Zoro-Juurou and Iceburg, four each, in every Franky list. */
const FRANKY_CORE = [
  [4, 'EB02-017'], // Nami
  [4, 'ST18-004'], // Zoro-Juurou
  [4, 'OP18-061'], // Iceburg
] as const;

export const TRAINING_DECKS: readonly TrainingDeck[] = [
  {
    id: 'training:franky-base',
    name: 'Franky · Standard',
    leader: FRANKY,
    archetypeId: FRANKY_ARCH,
    from: 'The 7-1 Japanese winner’s list, with the Nico Robin change for the expected meta.',
    note: '2 Trafalgar Law and 3 Zambai; no Sanji.',
    url: '',
    main: [
      [2, 'OP09-069'], // Trafalgar Law
      ...FRANKY_CORE,
      [3, 'OP18-066'], // Zambai
      [3, 'OP18-072'], // The Franky Family
      [4, 'OP18-034'], // Franky
      [2, 'OP18-031'], // Nico Robin
      [1, 'EB02-061'], // Monkey.D.Luffy
      [3, 'OP18-118'], // Monkey.D.Luffy
      ...FRANKY_TAIL,
    ],
  },
  {
    id: 'training:franky-trigger',
    name: 'Franky · Trigger-proof tech',
    leader: FRANKY,
    archetypeId: FRANKY_ARCH,
    from: 'The Standard list with three swaps for decks that remove Characters with Life Triggers and effects (Spandam, Rocks): 2 Nola for 2 Trafalgar Law, and a 4th Monkey.D.Luffy for a Nico Robin. A test list (2026-12-05), not a tournament result.',
    note: '2 Nola OP15-069 and a 4th Monkey.D.Luffy OP18-118 in; Trafalgar Law out; 1 Nico Robin.',
    url: '',
    main: [
      [2, 'OP15-069'], // Nola
      ...FRANKY_CORE,
      [3, 'OP18-066'], // Zambai
      [3, 'OP18-072'], // The Franky Family
      [4, 'OP18-034'], // Franky
      [1, 'OP18-031'], // Nico Robin
      [1, 'EB02-061'], // Monkey.D.Luffy
      [4, 'OP18-118'], // Monkey.D.Luffy
      ...FRANKY_TAIL,
    ],
  },
  {
    id: 'training:franky-gp',
    name: 'Franky · Sanji Blocker tech',
    leader: FRANKY,
    archetypeId: FRANKY_ARCH,
    from: 'The Standard list with 2 Law swapped for 2 Nami (PRB02-012) and 2 Zambai for 2 Sanji, a Blocker with a 2000 Counter. Called the GP crossover before 2026-12-04.',
    note: '2 Nami PRB02-012 and 2 Sanji OP07-064 in; Law out; 1 Zambai.',
    url: '',
    main: [
      [2, 'PRB02-012'], // Nami
      ...FRANKY_CORE,
      [1, 'OP18-066'], // Zambai
      [3, 'OP18-072'], // The Franky Family
      [4, 'OP18-034'], // Franky
      [2, 'OP18-031'], // Nico Robin
      [2, 'OP07-064'], // Sanji
      [1, 'EB02-061'], // Monkey.D.Luffy
      [3, 'OP18-118'], // Monkey.D.Luffy
      ...FRANKY_TAIL,
    ],
  },
  {
    id: 'training:franky-gp-pudding',
    name: 'Franky · Sanji & Pudding tech',
    leader: FRANKY,
    archetypeId: FRANKY_ARCH,
    from: 'The Sanji Blocker tech list with the last Zambai as Sanji & Pudding, a test for the Thousand Sunny combo.',
    note: '1 Sanji & Pudding EB02-035 in place of the last Zambai.',
    url: '',
    main: [
      [2, 'PRB02-012'], // Nami
      ...FRANKY_CORE,
      [3, 'OP18-072'], // The Franky Family
      [4, 'OP18-034'], // Franky
      [2, 'OP18-031'], // Nico Robin
      [2, 'OP07-064'], // Sanji
      [1, 'EB02-035'], // Sanji & Pudding
      [1, 'EB02-061'], // Monkey.D.Luffy
      [3, 'OP18-118'], // Monkey.D.Luffy
      ...FRANKY_TAIL,
    ],
  },
  {
    id: 'training:franky-budget',
    name: 'Franky · Budget (no Secret Rare Luffy)',
    leader: FRANKY,
    archetypeId: FRANKY_ARCH,
    from: 'The Sanji Blocker tech list while waiting for the Secret Rare Luffy: 2 Luffy EB02-061, a 3rd Sanji and a 3rd Nico Robin.',
    note: 'No Monkey.D.Luffy OP18-118; 3 Sanji, 3 Nico Robin, 2 Luffy EB02-061.',
    url: '',
    main: [
      [2, 'PRB02-012'], // Nami
      ...FRANKY_CORE,
      [1, 'OP18-066'], // Zambai
      [3, 'OP18-072'], // The Franky Family
      [4, 'OP18-034'], // Franky
      [3, 'OP18-031'], // Nico Robin
      [3, 'OP07-064'], // Sanji
      [2, 'EB02-061'], // Monkey.D.Luffy
      ...FRANKY_TAIL,
    ],
  },
  {
    id: 'training:luffy-gp',
    name: 'Luffy (Green/Purple) · Standard, pre-OP-18',
    leader: LUFFY,
    archetypeId: LUFFY_ARCH,
    from: 'A reference list, not your own: IceLoom, 4th place, Regional Lille, 2026-04-11. It is from before the 2026-10-12 banlist and before OP-18; it is still legal in Standard today.',
    note: '4 Mamaragan, 4 Sanji & Pudding, 2 Monkey.D.Luffy OP13-118; no OP-18 cards.',
    url: 'https://onepiece.limitlesstcg.com/decks/list/6227',
    main: [
      [4, 'EB02-017'], // Nami
      [4, 'PRB02-012'], // Nami
      [4, 'ST18-001'], // Uso-Hachi
      [4, 'ST18-004'], // Zoro-Juurou
      [3, 'PRB02-005'], // Monkey.D.Luffy
      [2, 'OP14-031'], // Nami
      [4, 'EB02-035'], // Sanji & Pudding
      [4, 'OP07-064'], // Sanji
      [2, 'OP13-118'], // Monkey.D.Luffy
      [2, 'OP15-032'], // Brook
      [1, 'EB02-061'], // Monkey.D.Luffy
      [4, 'OP15-078'], // Mamaragan
      [4, 'OP09-078'], // Gum-Gum Giant
      [4, 'OP13-040'], // I Know You're Strong... So I'll Go All Out from the Very Start!!!
      [2, 'OP05-076'], // When You're at Sea You Fight against Pirates!!
      [2, 'OP08-036'], // Electrical Luna
    ],
  },
];

export const trainingSpec = (d: TrainingDeck): DeckSpec => ({
  leader: d.leader,
  main: d.main.flatMap(([n, id]) => Array.from({ length: n }, () => id)),
});

export const trainingDeck = (id: string): TrainingDeck | undefined =>
  TRAINING_DECKS.find((d) => d.id === id);
