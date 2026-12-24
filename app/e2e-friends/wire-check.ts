/**
 * Run through tsx by hidden.ts (the engine's packages import JSON, which Playwright's loader does not
 * accept): was anything that one player received, or that their page held, something they had not been
 * shown? What was shown, and when, comes from the record that both get after the end: the game is played
 * again from it, and the rules of the zones and the cards' own events say what a player saw. What the
 * engine says a player may see is what is being checked, so it is not asked.
 *
 * A position and the log are compared place by place. All else (a prompt, a label, a record of an effect)
 * is only searched for cards of the other deck never shown so far, by number and by name: that such a text
 * names one of this player's own cards, or a card shown before, says nothing by itself.
 *
 * Reads `Question` from the file it is given, or stdin; writes `Answer`.
 */
import '../../test-setup/scripts.ts';
import { readFileSync } from 'node:fs';
import {
  createGame,
  reduce,
  summaryHash,
  type Decision,
  type GameEvent,
  type GameState,
  type PlayerId,
} from '@optcg/engine';
import { internals } from '../../engine/src/testing.ts';
import type { GameServerMsg } from '../../server/src/protocol.ts';
import { cardMap, lookup } from '../test/support.ts';
import type { Answer, Question, Spots } from './hidden.ts';

const {
  me,
  frames,
  looks,
  record,
  leaks = [],
} = JSON.parse(readFileSync(process.argv[2] ?? 0, 'utf8')) as Question;
const them: PlayerId = me === 'p1' ? 'p2' : 'p1';
if (!('setup' in record.start) || record.rewinds.length) throw new Error('not a plain whole game');
const { setup } = record.start;
const PLAYERS = ['p1', 'p2'] as const;
const HIDDEN = ['hand', 'life', 'deck'] as const;

// -------------------------------------------------------------------------------------------
// The truth: every position, and the cards `me` had been shown by then
// -------------------------------------------------------------------------------------------

interface Truth {
  state: ReturnType<typeof internals>;
  /** The engine's ids of the cards of which `me` knows that they are where they are. */
  seen: Set<string>;
  /** The numbers of all cards shown so far, wherever they are now. */
  numbers: Set<string>;
  /** The cards `me` is looking at through an effect. */
  looking: Set<string>;
  /** What happened on the way here, and what of each event `me` could not see. */
  events: { event: GameEvent; from: boolean; to: boolean }[];
}
const OPEN = new Set(['leader', 'characters', 'stage', 'trash', 'resolving']);
const inSight = (zone: string, owner: string, faceUp: boolean): boolean =>
  OPEN.has(zone) || (zone === 'hand' && owner === me) || (zone === 'life' && faceUp);

const truths: Truth[] = [];
const ids = new Set<string>();
const hashes = new Set<string>();
const seen = new Set<string>();
const numbers = new Set<string>();
let looking = new Set<string>();
/** Who looked at Life cards last: only they know the order these are put back in. */
let lifeLooker: PlayerId | null = null;

function take(state: GameState, events: readonly GameEvent[]): void {
  const s = internals(state);
  hashes.add(summaryHash(state));
  const before = truths.at(-1)?.state;
  /** The two decks and Life areas while the events go by. What is put there is taken to go on top. */
  const piles = (zone: 'deck' | 'life') => ({
    p1: [...(before?.players.p1[zone] ?? [])] as string[],
    p2: [...(before?.players.p2[zone] ?? [])] as string[],
  });
  const now = { deck: piles('deck'), life: piles('life') };
  const show = (id: string, card = s.cards[id]?.card) => {
    seen.add(id);
    if (card) numbers.add(card);
  };
  const told: Truth['events'] = [];
  for (const e of events) {
    const event = { event: e, from: false, to: false };
    told.push(event);
    if (e.type === 'CardRevealed' || e.type === 'TriggerRevealed')
      show(e.instance as string, e.card as string);
    if (e.type === 'CardMoved') {
      const { instance, newInstance, card, from, to } = e as unknown as Record<string, string>;
      const owner = e.owner as PlayerId;
      event.from = !inSight(from!, owner, e.wasFaceUp === true);
      event.to = !inSight(to!, owner, e.faceUp === true);
      if (from === 'deck' || from === 'life')
        now[from][owner] = now[from][owner].filter((id) => id !== instance);
      if (to === 'deck' || to === 'life') now[to][owner].unshift(newInstance!);
      const looked = looking.has(instance!);
      seen.delete(instance!);
      if (!event.from || !event.to || e.revealed === true || looked) {
        numbers.add(card!);
        // The other player may put several into their deck, in an order they do not tell. One that goes
        // there from the Life area instead of to the hand goes alone.
        if (to !== 'deck' || owner === me || looked || e.instead !== undefined)
          seen.add(newInstance!);
      }
      if (looked) looking.add(newInstance!);
    }
    // From here on nobody knows where in this deck a card is.
    if (e.type === 'Shuffled') for (const id of now.deck[e.player as PlayerId]) seen.delete(id);
    if (e.type === 'CardsLooked') {
      const zone = e.zone === 'life' ? 'life' : 'deck';
      if (zone === 'life') lifeLooker = e.player as PlayerId;
      if (e.player === me)
        for (const id of now[zone][e.owner as PlayerId].slice(0, e.count as number)) {
          looking.add(id);
          show(id);
        }
    }
    if (e.type === 'LifeReordered' && lifeLooker !== me)
      for (const id of now.life[e.player as PlayerId]) seen.delete(id);
  }
  looking = new Set();
  for (const f of s.stack) {
    if (f.f === 'effect' && f.controller === me) f.look?.forEach((id) => looking.add(id));
    // A Life card that `me` is asked about: its [Trigger], or into the hand.
    if (f.f === 'damage' && f.pending && s.cards[f.pending]?.owner === me) show(f.pending);
  }
  for (const id of looking) show(id);
  for (const id of Object.keys(s.cards)) {
    const c = s.cards[id]!;
    ids.add(id);
    if (inSight(c.zone, c.owner, c.faceUp)) show(id);
  }
  truths.push({
    state: s,
    seen: new Set(seen),
    numbers: new Set(numbers),
    looking: new Set(looking),
    events: told,
  });
}

const first = createGame({ ...setup, cards: lookup });
take(first.state, first.events);
let state = first.state;
for (const action of record.actions) {
  const step = reduce(state, action);
  take(step.state, step.events);
  state = step.state;
}

// -------------------------------------------------------------------------------------------
// Numbers and names of the other deck
// -------------------------------------------------------------------------------------------

const mine = new Set([setup.decks[me].leader, ...setup.decks[me].main]);
const theirs = new Set(setup.decks[them].main);

const numbersIn = (text: string) => new Set(text.match(/\b[A-Z]+\d*-\d{3}\b/g));
/** Numbers of the other deck in `text` that `me` had not been shown at `t`. */
const strange = (text: string, t: Truth | null): string[] =>
  [...numbersIn(text)].filter((id) => theirs.has(id) && !t?.numbers.has(id));

const nameOf = (id: string): string => cardMap().get(id)!.name;
const wordsOf = (id: string): string => {
  const c = cardMap().get(id)!;
  return [c.name, c.effectText, c.triggerText ?? '', ...c.types].join('\n');
};
/** The names that only cards never shown so far have. Not one in the text of a card that is no secret. */
function secretNames(t: Truth | null): Map<string, string> {
  const open = [...mine, setup.decks[them].leader, ...(t?.numbers ?? [])].map(wordsOf).join('\n');
  return new Map(
    [...theirs]
      .filter((id) => !t?.numbers.has(id) && !open.includes(nameOf(id)))
      .map((id) => [id, nameOf(id)]),
  );
}
const namesAt = new Map<Truth | null, Map<string, string>>();
function secretsAt(t: Truth | null): Map<string, string> {
  let names = namesAt.get(t);
  if (!names) namesAt.set(t, (names = secretNames(t)));
  return names;
}

// -------------------------------------------------------------------------------------------
// A position, place by place
// -------------------------------------------------------------------------------------------

type State = Extract<GameServerMsg, { t: 'state' }>;
interface Skeleton {
  state: {
    cards: Record<string, Record<string, unknown> & { card: string }>;
    players: Record<PlayerId, Record<(typeof HIDDEN)[number], string[]>>;
    known: Record<PlayerId, string[]>;
    decision: Decision | null;
  };
  hidden: Record<string, string>;
}

/** What `cards` (null: face down) says of a zone and `me` did not know. */
function tooMuch(
  cards: readonly (string | null)[],
  zone: (typeof HIDDEN)[number],
  p: PlayerId,
  t: Truth,
): string[] {
  const real = t.state.players[p][zone].map((id) => ({
    card: t.state.cards[id]!.card as string,
    seen: t.seen.has(id),
  }));
  if (real.length !== cards.length) return [`${cards.length} cards, not ${real.length},`];
  if (zone !== 'hand' || p === me)
    return cards.filter(
      (card, i): card is string => card !== null && !(real[i]!.seen && real[i]!.card === card),
    );
  // The other hand is not told in its order: there it is how many.
  const known = real.filter((c) => c.seen).map((c) => c.card);
  return cards.filter((card): card is string => {
    if (card === null) return false;
    const i = known.indexOf(card);
    if (i >= 0) known.splice(i, 1);
    return i < 0;
  });
}

/**
 * What is asked, in words: they name only cards that `me` can tell where they are, of either deck, or what
 * is in the text of those. What the other player is asked names none.
 */
function* wrongInQuestion(decision: Decision | null, t: Truth): Generator<string> {
  if (!decision) return;
  const { player, prompt, source, options } = decision;
  const text = [prompt, source?.label, ...(options ?? []).map((o) => o.label)].join('\n');
  const other = player !== me;
  if (other && (source || options)) yield 'more than the kind of question';
  const open = other
    ? ''
    : [
        ...new Set(
          [...t.seen].map((id) => t.state.cards[id]?.card).filter((id) => id !== undefined),
        ),
      ]
        .map(wordsOf)
        .join('\n');
  for (const id of new Set([...mine, ...theirs]))
    if (text.includes(id) || (text.includes(nameOf(id)) && !open.includes(nameOf(id))))
      yield `${nameOf(id)} in the question`;
}

const NOTHING = JSON.stringify([false, false, 0, null, null, []]);

function* wrongIn({ snapshot }: State, t: Truth): Generator<string> {
  for (const [name, view] of [
    ['', snapshot.view],
    [' (search)', snapshot.search],
  ] as const) {
    for (const p of PLAYERS)
      for (const zone of HIDDEN) {
        const cards = view.zones[p][zone];
        // A card known where it lies is face down, and named apart by its place. In the other hand a card
        // being played comes first and has no such place.
        const lead = cards.findIndex((c) => c.card === null);
        const shift = zone === 'hand' && p === them ? Math.max(lead, 0) : 0;
        const all = cards.map((c, i) => c.card ?? view.known[`${p}.${zone}.${i - shift}`] ?? null);
        const told = Object.keys(view.known).filter((h) => h.startsWith(`${p}.${zone}.`));
        if (told.length > all.filter((card, i) => card && cards[i]!.card === null).length)
          yield `a place that is not there in ${p}'s ${zone}${name}`;
        for (const card of tooMuch(all, zone, p, t)) yield `${card} in ${p}'s ${zone}${name}`;
        for (const c of cards)
          if (
            c.card === null &&
            (!/^p[12]\.[a-z]+\.\d+$/.test(c.handle) ||
              JSON.stringify([c.rested, c.faceUp, c.don, c.power, c.cost, c.keywords]) !== NOTHING)
          )
            yield `more than a back in ${p}'s ${zone}${name}`;
      }
    yield* wrongInQuestion(view.decision, t);
    const looked = [...t.looking].map((id) => t.state.cards[id]?.card as string | undefined);
    for (const { card } of view.looking)
      if (!looked.includes(card ?? undefined)) yield `${card} being looked at${name}`;
  }

  // The whole position once more, for the hints.
  const skeleton = snapshot.search.skeleton as unknown as Skeleton;
  const { cards, players, known } = skeleton.state;
  yield* wrongInQuestion(skeleton.state.decision, t);
  const placed = new Set<string>();
  for (const p of PLAYERS)
    for (const zone of HIDDEN) {
      const list = players[p][zone];
      for (const id of list) placed.add(id);
      const all = list.map((id) => cards[id]!.card || null);
      for (const card of tooMuch(all, zone, p, t)) yield `${card} in ${p}'s ${zone} (skeleton)`;
    }
  for (const [id, c] of Object.entries(cards)) {
    if (!placed.has(id) && !OPEN.has(c.zone as string)) yield `a card in no place (skeleton)`;
    const blank = !c.rested && !c.faceUp && !c.don && c.played === -1;
    if ((id in skeleton.hidden || !c.card) && (c.card || c.key || !blank))
      yield `${c.card || 'more than a back'} at ${skeleton.hidden[id]} (skeleton)`;
  }
  if (known[them].some((id) => !cards[id]?.card))
    yield `what the other player knows of a hidden card (skeleton)`;
}

/** What the log says of cards that moved from one hidden place to another, or where they came from. */
function* wrongInLog({ snapshot: { log, actionCount } }: State): Generator<string> {
  const steps = [log.start, ...log.events];
  if (steps.length !== actionCount + 1) yield 'a log of another length';
  for (const [n, events] of steps.entries()) {
    const real = truths[n]?.events ?? [];
    if (real.length !== events.length) yield `a log with other events at ${n}`;
    for (const [i, { event, from, to }] of real.entries()) {
      const told = events[i];
      if (event.type !== 'CardMoved' || !told) continue;
      if (from && to && event.revealed !== true && (told.card !== undefined || told.lki))
        yield `${told.card as string} in the log at ${n}`;
      if ((from && told.instance !== undefined) || (to && told.newInstance !== undefined))
        yield `which card it was in the log at ${n}`;
    }
  }
}

// -------------------------------------------------------------------------------------------
// All that was received, and what the page held
// -------------------------------------------------------------------------------------------

const decoded = (html: string) =>
  html
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&');
/** As it stands in a message. */
const quoted = (name: string) => JSON.stringify(name).slice(1, -1);

const always: string[] = [];
for (const id of theirs) if (mine.has(id)) always.push(`both decks have ${id}: pick others`);

/** The position after each frame. */
const after: (Truth | null)[] = [];
{
  let at: Truth | null = null;
  for (const { text } of frames) {
    const msg = JSON.parse(text) as GameServerMsg;
    if (msg.t === 'over') break;
    if (msg.t === 'state') at = truths[msg.snapshot.actionCount] ?? null;
    after.push(at);
  }
}

function* wrongInFrame(i: number, from: string, text: string): Generator<string> {
  const at = after[i]!;
  const msg = JSON.parse(text) as GameServerMsg;
  if (msg.t === 'state') {
    if (!at) {
      yield 'no such position';
      return;
    }
    if (msg.seat !== me) yield 'of the other seat';
    yield* wrongIn(msg, at);
    yield* wrongInLog(msg);
  }
  yield* strange(text, at);
  for (const name of secretsAt(at).values()) if (text.includes(quoted(name))) yield name;
  if (from === 'group') return;
  const { entropy, seed } = setup;
  if (!entropy || text.includes(entropy)) yield 'the entropy';
  if (new RegExp(`\\b${seed}\\b`).test(text)) yield 'the seed';
  for (const [id] of text.matchAll(/\$[a-z0-9]{7}/g))
    if (ids.has(id)) yield `the engine's id ${id}`;
  for (const hash of hashes) if (text.includes(hash)) yield 'a state hash';
}
const checkFrame = (i: number, text: string): string[] => {
  const { from } = frames[i]!;
  const { t } = JSON.parse(text) as GameServerMsg;
  const what = `frame ${i} (${from === 'group' ? 'group' : 'game'}, ${t})`;
  return [...wrongInFrame(i, from, text)].map((problem) => `${what}: ${problem}`);
};
function checkLook(n: number, html: string): string[] {
  const t = after[n - 1];
  if (!t) return [];
  const text = decoded(html);
  return [...strange(text, t), ...[...secretsAt(t).values()].filter((x) => text.includes(x))].map(
    (problem) => `the page after frame ${n - 1}: ${problem}`,
  );
}

const problems = [
  ...always,
  ...after.flatMap((_, i) => checkFrame(i, frames[i]!.text)),
  ...looks.flatMap((look) => checkLook(look.after, look.html)),
];

// -------------------------------------------------------------------------------------------
// For the controls (hidden.ts): where a leak would be worst to miss, as late in the game as there is one
// -------------------------------------------------------------------------------------------

const spots: Spots = {
  secret: null,
  copy: null,
  deck: null,
  life: null,
  name: null,
  log: null,
  page: null,
};
let states = 0;
for (const [frame, t] of after.entries()) {
  if (!t || (JSON.parse(frames[frame]!.text) as GameServerMsg).t !== 'state') continue;
  states++;
  const unseen = (p: PlayerId, zone: (typeof HIDDEN)[number]) =>
    t.state.players[p][zone]
      .map((id, place) => ({ id, frame, place, card: t.state.cards[id]!.card as string }))
      .filter(({ id }) => !t.seen.has(id))
      .map(({ id: _, ...spot }) => spot);
  // Of a copy that `me` saw go into that hand, the number says nothing new.
  const known = new Set(
    t.state.players[them].hand.filter((id) => t.seen.has(id)).map((id) => t.state.cards[id]!.card),
  );
  // In the hand if there is one at any time, for that is the zone told without places.
  for (const zone of ['deck', 'life', 'hand'] as const)
    for (const spot of unseen(them, zone)) {
      const kind = t.numbers.has(spot.card) ? 'copy' : 'secret';
      if (zone === 'hand' ? !known.has(spot.card) : spots[kind]?.zone !== 'hand')
        spots[kind] = { ...spot, zone };
    }
  spots.deck = unseen(me, 'deck')[0] ?? spots.deck;
  spots.life = unseen(me, 'life')[0] ?? spots.life;
  for (const [card, name] of secretsAt(t)) spots.name = { frame, card, name };
  // One more copy of a card shown by then, drawn or put away unseen: only its place in the log tells.
  for (const [step, { events }] of truths.entries()) {
    if (truths[step] === t) break;
    for (const [i, { event, from, to }] of events.entries())
      if (from && to && event.revealed !== true && t.numbers.has(event.card as string))
        spots.log = { frame, step, event: i, card: event.card as string };
  }
}
for (const [look, { after: n }] of looks.entries())
  for (const [card, name] of after[n - 1] ? secretsAt(after[n - 1]!) : [])
    spots.page = { look, card, name };

process.stdout.write(
  JSON.stringify({
    problems: [...new Set(problems)],
    states,
    names: looks.reduce(
      (n, look) => n + (after[look.after - 1] ? secretsAt(after[look.after - 1]!).size : 0),
      0,
    ),
    ...spots,
    found: leaks.map((leak) =>
      'frame' in leak
        ? checkFrame(leak.frame, leak.text)
        : checkLook(looks[leak.look]!.after, leak.html),
    ),
  } satisfies Answer),
);
