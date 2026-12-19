/**
 * Helpers for the OP-02 independent tests, group 2 (OP02-022 .. OP02-046, the cards listed in the brief).
 * Public API, frozen fixtures and the shared kit only. Scenery stats are noted next to each constant.
 */
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { choices, kind } from './kit.ts';

export * from './helpers-op04-ind-g2.ts';

/** Leaders as scenery. */
export const LD2 = {
  /** OP02-001 Edward.Newgate: Red, 6000, 6 Life, {The Four Emperors}/{Whitebeard Pirates}. [End of Your Turn] add 1 Life card to hand. */
  newgate: 'OP02-001',
  /** OP03-001 Portgas.D.Ace: Red, 5000, 5 Life, {Whitebeard Pirates}: WB type, not named Newgate. */
  ace: 'OP03-001',
  /** OP01-031 Kouzuki Oden (Leader): Green, 5000, 5 Life, {Land of Wano}/{Kouzuki Clan}. */
  odenLeader: 'OP01-031',
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life. */
  kid: 'ST02-001',
} as const;

/**
 * Neutral vanilla Characters by cost: no {Whitebeard Pirates}, {FILM}, {Straw Hat Crew}, {Minks} or
 * {Land of Wano} type and no effect text.
 */
export const N = {
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, {Buggy Pirates}. */
  c1: 'OP02-060',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000, {Happosui Army}. */
  c2: 'OP01-012',
  /** OP01-081 Punk Hazard vanilla: cost 3, 5000, Counter +1000. */
  c3: 'OP01-081',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000, {Giant}/{New Giant Pirates}. */
  c4: 'OP01-018',
  /** EB01-032 vanilla: cost 5, 7000, Counter +1000, {Animal}/{Impel Down}. */
  c5: 'EB01-032',
  /** EB02-042 vanilla: cost 6, 8000, Counter +1000, {Navy}. */
  c6: 'EB02-042',
  /** EB01-055 vanilla: cost 7, 9000, Counter +1000, {Big Mom Pirates}. */
  c7: 'EB01-055',
  /** EB02-004 vanilla: cost 8, 10000, Counter +1000, {Accino Family}. */
  c8: 'EB02-004',
} as const;

/** Whitebeard Pirates and similar scenery. */
export const WB2 = {
  /** OP02-003 Atmos: Red Character, cost 4, 6000, {Whitebeard Pirates}, no effect. */
  atmos4: 'OP02-003',
  /** OP02-006 Kingdew: Red Character, cost 5, 7000, {Whitebeard Pirates}, no effect. */
  kingdew5: 'OP02-006',
  /** OP01-023 Marco: Red Character, cost 3, 5000, {Former Whitebeard Pirates}, no effect. */
  marco3: 'OP01-023',
  /** OP12-002 Edward.Newgate: Red Character, cost 5, 6000, {Whitebeard Pirates}, no effect. */
  newgateChar: 'OP12-002',
  /** OP02-020 LittleOars Jr.: Red Character, cost 7, 9000, {Giant}/{Whitebeard Pirates Allies}, no effect. */
  oars7: 'OP02-020',
  /** OP02-024 Moby Dick: Red Stage with the {Whitebeard Pirates} type. */
  moby: 'OP02-024',
  /** OP02-022 Whitebeard Pirates: Red Event with the {Whitebeard Pirates} type. */
  event: 'OP02-022',
  /** P-015 Sunny-Kun: Red Character, cost 1, 3000, {FILM}/{Straw Hat Crew}, no effect. */
  sunny1: 'P-015',
  /** OP01-018 Hajrudin: Red Character, cost 4, 6000, {Giant}/{New Giant Pirates}, no effect. */
  hajrudin4: 'OP01-018',
  /** OP08-103 Charlotte Custard: Character, cost 2, [Activate:Main] once per turn, cost "add 1 Life card to hand". */
  custard: 'OP08-103',
} as const;

/** Green scenery for the OP-02 Green cards. */
export const GR = {
  /** OP01-043 Shinobu: Green Character, cost 3, 5000, {Land of Wano}, no effect. */
  shinobu3: 'OP01-043',
  /** OP01-036 Otsuru: Green Character, cost 1, 3000, {Land of Wano}, no effect. */
  otsuru1: 'OP01-036',
  /** OP01-037 Kawamatsu: Green Character, cost 2, 3000, {Fish-Man}/{Land of Wano}, no effect. */
  kawamatsu2: 'OP01-037',
  /** OP02-042 Yamato: Green Character, cost 4, 6000, {Land of Wano}; also treated as [Kouzuki Oden]. */
  yamato4: 'OP02-042',
  /** ST09-009 Fugetsu Omusubi: Yellow Character, cost 3, 4000, {Land of Wano}, no effect. */
  yellowWano3: 'ST09-009',
  /** OP02-028 Usopp: Green Character, cost 3, 5000, {FILM}/{Straw Hat Crew}, no effect. */
  usopp3: 'OP02-028',
  /** OP02-033 Jinbe: Green Character, cost 2, 4000, {FILM}/{Fish-Man}/{Straw Hat Crew}, no effect. */
  jinbe2: 'OP02-033',
  /** OP02-043 Roronoa Zoro: Green Character, cost 4, 6000, {FILM}/{Straw Hat Crew}/{Supernovas}, no effect. */
  zoro4: 'OP02-043',
  /** OP02-039 Franky: Green Character, cost 5, 7000, {FILM}/{Straw Hat Crew}, no effect. */
  franky5: 'OP02-039',
  /** OP02-075 Shiki: Purple Character, cost 2, 3000, {FILM}/{Golden Lion Pirates}, no effect. */
  filmOnly2: 'OP02-075',
  /** OP07-099 Usopp: Yellow Character, cost 1, 2000, {Straw Hat Crew}/{Egghead}, no effect. */
  shcOnly1: 'OP07-099',
  /** OP07-103 Tony Tony.Chopper: Yellow Character, cost 2, 3000, {Straw Hat Crew}, [Blocker]-free but with a text; not vanilla. */
  shcText2: 'OP07-103',
  /** OP01-012 Sai: Character, cost 2, 4000, no {FILM}/{Straw Hat Crew}/{Minks} type. */
  plain2: 'OP01-012',
  /** OP02-045 Three Sword Style Oni Giri: Green Event with {FILM}. */
  filmEvent: 'OP02-045',
  /** OP02-035 Trafalgar Law: Green Character, cost 2, has an [Activate:Main] (not "no base effect"). */
  law2: 'OP02-035',
  /** OP02-036 Nami: Green Character, cost 3, {FILM}/{Straw Hat Crew}. */
  nami3: 'OP02-036',
} as const;

/** {Minks} scenery. */
export const MK = {
  /** OP01-009 Carrot: Red Character, cost 2, 3000, {Minks}, no effect. */
  carrot2: 'OP01-009',
  /** OP08-027 Tristan: Green Character, cost 1, 3000, {Minks}, no effect. */
  tristan1: 'OP08-027',
  /** ST07-014 Pekoms: Yellow Character, cost 3, 5000, {Minks}/{Big Mom Pirates}, no effect. */
  pekoms3: 'ST07-014',
  /** OP02-027 Inuarashi: Green Character, cost 3, 4000, {Land of Wano}/{Minks}/{The Akazaya Nine}. */
  inuarashi3: 'OP02-027',
  /** OP02-029 Carrot: Green Character, cost 5, 5000, {Minks}. [End of Your Turn] set 1 DON!! active. */
  carrot5: 'OP02-029',
  /** OP12-032 Nekomamushi: Green Character, cost 6, 7000, {Land of Wano}/{Minks}/{The Akazaya Nine}, no effect. */
  neko6: 'OP12-032',
  /** OP02-044 Wanda: Green Character, cost 2, 3000, {Minks}. */
  wanda2: 'OP02-044',
  /** OP08-034 Wanda: Green Character, cost 1, 2000, {Minks}, named [Wanda]. */
  wandaOther1: 'OP08-034',
  /** OP02-032 Shishilian: Green Character, cost 2, 3000, {Minks}. */
  shishilian2: 'OP02-032',
} as const;

/** Is `inst` in this player's `zone`? Thin readability wrapper. */
export const inZone = (
  g: TestGame,
  p: 'p1' | 'p2',
  zone: Parameters<TestGame['zone']>[1],
  card: string,
) => g.zone(p, zone).some((c) => c.card === card);

/** Step through decisions of the deciding player: decline every `optional`, finish empty `choose`s. */
export function skipToMain(g: TestGame, limit = 10): void {
  for (let i = 0; i < limit; i++) {
    const d = decision(g);
    if (!d || d.kind === 'main') return;
    if (d.kind === 'optional') act(g, { type: 'optional', accept: false });
    else if (d.kind === 'choose' && g.legal().some((a) => a.type === 'done'))
      act(g, { type: 'done' });
    else return;
  }
}

export { choices, kind };
