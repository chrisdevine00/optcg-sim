/**
 * What a game is set up with (flows F3a), and the address that says it: `?p1=OP17-039&p2=OP17-058
 * &opp=hotseat&first=me&seed=42&speed=4&skip=1&scenario=defend&start=1`. Read by the face-off
 * (../faceoff) and by links from the rest of the app.
 */
import type { Tier } from '../../train/model.ts';
import { TUTORIAL_DECK_IDS } from '../../tutorial/decks.ts';
import type { Speed } from '../game/controller.ts';
import { deckById, deckByLeader } from './decks.ts';

/**
 * Turn-time copy (review M5a-21). It must match docs/benchmarks.md "Pacing"; `app/test/setup-copy.test.ts`
 * fails when the two drift apart.
 */
export const TURN_TIME_PIRATE = 'typically 1–8 s a turn at 1×, up to about 10 s for a long one';
export const TURN_TIME_WARLORD = 'typically 4–8 s a turn at 1×, up to about 11 s for a long one';
export const TURN_TIME_EMPEROR = 'typically 10–15 s a turn at 1×, up to about 17 s for a long one';
export const TURN_TIME_ROOKIE = 'typically 1–8 s a turn at 1×, up to about 12 s for a long one';

/** The opponent: an AI tier, or a second player at this device. */
export type Opponent = Tier | 'hotseat';

export interface SetupChoice {
  myDeck: string;
  theirDeck: string;
  opponent: Opponent;
  first: 'roll' | 'me' | 'opp';
  names: [string, string];
  autoSkip: boolean;
  alwaysSkip: boolean;
  speed: Speed;
  seed: number | undefined;
  scenario?: string;
  /**
   * The first full game after the tutorial (M7 WP6, flows F2 step 6): the tutorial decks, Rookie,
   * Learner verbosity and the tier-1 lethal detector always on, for this one game only.
   */
  firstGame?: boolean;
  paused?: boolean;
  /** Tests: `iterations` makes the AI's search the same on every machine (`?aibudget=`). */
  aiBudgets?: 'iterations' | 'ms';
}

export function fromUrl(): Partial<SetupChoice> & { start?: boolean } {
  const q = new URLSearchParams(window.location.search);
  const out: Partial<SetupChoice> & { start?: boolean } = {};
  const p1 = q.get('p1');
  const p2 = q.get('p2');
  if (p1) out.myDeck = (deckById(p1) ?? deckByLeader(p1))?.id;
  if (p2) out.theirDeck = (deckById(p2) ?? deckByLeader(p2))?.id;
  const opp = q.get('opp');
  if (
    opp === 'hotseat' ||
    opp === 'rookie' ||
    opp === 'pirate' ||
    opp === 'warlord' ||
    opp === 'emperor'
  )
    out.opponent = opp;
  const first = q.get('first');
  if (first === 'me' || first === 'opp' || first === 'roll') out.first = first;
  const seed = q.get('seed');
  if (seed && /^\d+$/.test(seed)) out.seed = Number(seed);
  const speed = q.get('speed');
  if (speed === 'step') out.speed = 'step';
  else if (speed && ['0.5', '1', '2', '4'].includes(speed)) out.speed = Number(speed) as Speed;
  if (q.get('skip') === '1') out.alwaysSkip = true;
  if (q.get('ask') === '1') out.autoSkip = false;
  if (q.get('paused') === '1') out.paused = true;
  const budget = q.get('aibudget');
  if (budget === 'iterations' || budget === 'ms') out.aiBudgets = budget;
  const sc = q.get('scenario');
  // A named scenario, or `json:<base64url>` with a described position (tests, shared positions).
  if (sc) out.scenario = sc;
  const n1 = q.get('n1');
  const n2 = q.get('n2');
  if (n1 && n2) out.names = [n1.slice(0, 20), n2.slice(0, 20)];
  if (q.get('start') === '1') out.start = true;
  // The first-game preset (flows F2 step 6): the tutorial decks against Rookie, named on screen.
  if (q.get('preset') === 'first') {
    out.myDeck = TUTORIAL_DECK_IDS.mine;
    out.theirDeck = TUTORIAL_DECK_IDS.theirs;
    out.opponent = 'rookie';
    out.firstGame = true;
  }
  return out;
}

/** The address that sets this game up again (and starts it, with `&start=1`). */
export function queryOfChoice(c: SetupChoice): string {
  const q = new URLSearchParams({ p1: c.myDeck, p2: c.theirDeck, opp: c.opponent });
  if (c.first !== 'roll') q.set('first', c.first);
  if (c.seed !== undefined) q.set('seed', String(c.seed));
  if (c.alwaysSkip) q.set('skip', '1');
  if (!c.autoSkip) q.set('ask', '1');
  if (c.opponent === 'hotseat') {
    q.set('n1', c.names[0]);
    q.set('n2', c.names[1]);
  }
  return `?${q.toString()}`;
}

/**
 * The address on screen, with what is chosen now in place of what it named: a reload, or New game,
 * shows the same two decks. What it says of anything else (speed, a scenario) stays.
 */
export function withChoice(search: string, c: SetupChoice): string {
  const q = new URLSearchParams(search);
  for (const k of [
    'p1',
    'p2',
    'opp',
    'first',
    'seed',
    'skip',
    'ask',
    'n1',
    'n2',
    'preset',
    'start',
  ])
    q.delete(k);
  const chosen = new URLSearchParams(queryOfChoice(c));
  for (const [k, v] of q) chosen.append(k, v);
  return `?${chosen.toString()}`;
}

/** The AI levels, easiest first: `short` shows under the control, `about` in the game options. */
export const LEVELS: { v: Tier; label: string; short: string; about: string }[] = [
  {
    v: 'rookie',
    label: 'Rookie',
    short: 'Plays random legal moves.',
    about: `plays random legal moves, but always defends a lethal attack and never attacks when it cannot win · ${TURN_TIME_ROOKIE}`,
  },
  {
    v: 'pirate',
    label: 'Pirate',
    short: 'Plays its deck’s game plan.',
    about: `plays its deck’s game plan one turn at a time, and explains each move · ${TURN_TIME_PIRATE}`,
  },
  {
    v: 'warlord',
    label: 'Warlord',
    short: 'Plans each turn.',
    about: `plans each turn by trying thousands of lines against hands it guesses from your deck’s usual lists (it never sees your hidden cards), and explains each move · ${TURN_TIME_WARLORD}`,
  },
  {
    v: 'emperor',
    label: 'Emperor',
    short: 'The Warlord with more time to think.',
    about: `the Warlord’s search with more than twice the thinking time; not measured to play stronger · ${TURN_TIME_EMPEROR}`,
  },
];
