/**
 * Run through tsx by hidden.ts (the engine's packages import JSON, which Playwright's loader does not
 * accept): was anything that one player received, or that their page held, something they had not been
 * shown? What was shown, and when, comes from the record that both get after the end: the game is played
 * again from it, and the rules of the zones and the cards' own events say what a player saw. What the
 * engine says a player may see is what is being checked, so it is not asked.
 *
 * Reads `Question` on stdin, writes `Answer`.
 */
import '../../test-setup/scripts.ts';
import { readFileSync } from 'node:fs';
import {
  createGame,
  reduce,
  summaryHash,
  type GameEvent,
  type GameState,
  type PlayerId,
} from '@optcg/engine';
import { internals } from '../../engine/src/testing.ts';
import type { GameServerMsg } from '../../server/src/protocol.ts';
import { cardMap, lookup } from '../test/support.ts';
import type { Answer, Question } from './hidden.ts';

const { me, frames, looks, record } = JSON.parse(readFileSync(0, 'utf8')) as Question;
const them: PlayerId = me === 'p1' ? 'p2' : 'p1';
if (!('setup' in record.start) || record.rewinds.length) throw new Error('not a plain whole game');
const { setup } = record.start;
const problems: string[] = [];

// -------------------------------------------------------------------------------------------
// The truth: every position, and the cards `me` had been shown by then
// -------------------------------------------------------------------------------------------

interface Truth {
  state: ReturnType<typeof internals>;
  /** The engine's ids of the cards shown so far, that are still the same card in the same place. */
  seen: Set<string>;
  /** Their numbers, and those of cards that have moved on since. */
  numbers: Set<string>;
}
const OPEN = new Set(['leader', 'characters', 'stage', 'trash', 'resolving']);
const inSight = (zone: string, owner: string, faceUp: boolean): boolean =>
  OPEN.has(zone) || (zone === 'hand' && owner === me) || (zone === 'life' && faceUp);

const truths: Truth[] = [];
const ids = new Set<string>();
const hashes = new Set<string>();
const seen = new Set<string>();
const numbers = new Set<string>();

function take(state: GameState, events: readonly GameEvent[]): void {
  const s = internals(state);
  hashes.add(summaryHash(state));
  // A card that leaves the field is a new one to the engine. Who saw it go knows it still.
  for (const [old, now] of s.renames) if (seen.has(old)) seen.add(now);
  const show = (id: string) => {
    const card = s.cards[id];
    if (!card) return;
    seen.add(id);
    numbers.add(card.card);
  };
  for (const id of Object.keys(s.cards)) {
    const c = s.cards[id]!;
    ids.add(id);
    if (inSight(c.zone, c.owner, c.faceUp)) show(id);
  }
  // Looked at through an effect of this player.
  for (const f of s.stack) if (f.f === 'effect' && f.controller === me) f.look?.forEach(show);
  for (const e of events) {
    if (e.type === 'CardRevealed' || e.type === 'TriggerRevealed') show(e.instance as string);
    if (
      e.type === 'CardMoved' &&
      (e.revealed === true ||
        inSight(e.from as string, e.owner as string, e.wasFaceUp === true) ||
        inSight(e.to as string, e.owner as string, e.faceUp === true))
    )
      show(e.instance as string);
  }
  truths.push({ state: s, seen: new Set(seen), numbers: new Set(numbers) });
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
// What was received
// -------------------------------------------------------------------------------------------

const mine = new Set([setup.decks[me].leader, ...setup.decks[me].main]);
const theirs = new Set(setup.decks[them].main);
for (const id of theirs) if (mine.has(id)) problems.push(`both decks have ${id}: pick others`);

const numbersIn = (text: string) => new Set(text.match(/\b[A-Z]+\d*-\d{3}\b/g));
/** Numbers of the other deck in `text` that `me` had not been shown at `t`. */
const strange = (text: string, t: Truth | null): string[] =>
  [...numbersIn(text)].filter((id) => theirs.has(id) && !t?.numbers.has(id));

/** Cards that a position names in a hidden zone, more often than `me` saw them there. */
function named(cards: readonly (string | null)[], zone: string, p: PlayerId, t: Truth): string[] {
  const known = Object.entries(t.state.cards)
    .filter(([id, c]) => c.owner === p && c.zone === zone && t.seen.has(id))
    .map(([, c]) => c.card);
  return cards.filter((card): card is string => {
    if (card === null) return false;
    const i = known.indexOf(card);
    if (i >= 0) known.splice(i, 1);
    return i < 0;
  });
}

let at: Truth | null = null;
/** The position after each frame. */
const after: (Truth | null)[] = [];
let states = 0;
/** For the controls (hidden.ts): the last positions received at which a card was still a secret. */
let secret: Answer['secret'] = null;
let copy: Answer['copy'] = null;
for (const [i, { from, text }] of frames.entries()) {
  const msg = JSON.parse(text) as GameServerMsg;
  if (msg.t === 'over') break;
  const what = `frame ${i} (${from === 'group' ? 'group' : 'game'}, ${msg.t})`;
  if (msg.t === 'state') {
    states++;
    const { snapshot } = msg;
    at = truths[snapshot.actionCount] ?? null;
    if (!at) {
      problems.push(`${what}: no such position`);
      break;
    }
    if (msg.seat !== me) problems.push(`${what}: of the other seat`);
    for (const view of [snapshot.view, snapshot.search])
      for (const p of ['p1', 'p2'] as const)
        for (const zone of ['hand', 'life', 'deck'] as const) {
          const shown = view.zones[p][zone].map(({ card }) => card);
          const told = Object.entries(view.known).filter(([h]) => h.startsWith(`${p}.${zone}.`));
          for (const card of named([...shown, ...told.map(([, c]) => c)], zone, p, at))
            problems.push(`${what}: ${card} in ${p}'s ${zone}`);
        }
    const hand = Object.entries(at.state.cards).filter(
      ([, c]) => c.owner === them && c.zone === 'hand',
    );
    // Of a copy that `me` saw go into that hand, the number says nothing new.
    const inHand = new Set(hand.filter(([id]) => at!.seen.has(id)).map(([, c]) => c.card));
    for (const [, { card }] of hand) {
      if (inHand.has(card)) continue;
      if (at.numbers.has(card)) copy = { frame: i, card };
      else secret = { frame: i, card };
    }
  }
  after[i] = at;
  for (const id of strange(text, at)) problems.push(`${what}: ${id}`);
  if (from === 'group') continue;
  const { entropy, seed } = setup;
  if (!entropy || text.includes(entropy)) problems.push(`${what}: the entropy`);
  if (new RegExp(`\\b${seed}\\b`).test(text)) problems.push(`${what}: the seed`);
  for (const [id] of text.matchAll(/\$[a-z0-9]{7}/g))
    if (ids.has(id)) problems.push(`${what}: the engine's id ${id}`);
  for (const hash of hashes) if (text.includes(hash)) problems.push(`${what}: a state hash`);
}

// -------------------------------------------------------------------------------------------
// What the page held: numbers, and names too, since the page has the data of every card
// -------------------------------------------------------------------------------------------

const decoded = (html: string) =>
  html
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&');
const wordsOf = (id: string): string => {
  const c = cardMap().get(id)!;
  return [c.name, c.effectText, c.triggerText ?? '', ...c.types].join('\n');
};
let names = 0;
for (const { after: n, html } of looks) {
  const t = after[n - 1];
  if (!t) continue;
  const text = decoded(html);
  const what = `the page after frame ${n - 1}`;
  for (const id of strange(text, t)) problems.push(`${what}: ${id}`);
  // A name can also stand in the text of a card that is no secret.
  const open = [...mine, ...t.numbers].map(wordsOf).join('\n');
  for (const id of theirs) {
    const { name } = cardMap().get(id)!;
    if (t.numbers.has(id) || open.includes(name)) continue;
    names++;
    if (text.includes(name)) problems.push(`${what}: ${name}`);
  }
}

process.stdout.write(
  JSON.stringify({
    problems: [...new Set(problems)],
    states,
    names,
    secret,
    copy,
  } satisfies Answer),
);
