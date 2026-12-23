/** Nothing hidden reached a player over the wire, nor their page (wire-check.ts). */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect } from '@playwright/test';
import type { PlayerId } from '@optcg/engine';
import type { SessionRecord } from '../src/session/index.ts';
import type { GameServerMsg } from '../../server/src/protocol.ts';
import type { Frame, Look, Player } from './player.ts';

/** The same game, but for one frame or one page. */
export type Leak = { frame: number; text: string } | { look: number; html: string };
export interface Question {
  me: PlayerId;
  frames: Frame[];
  looks: Look[];
  record: SessionRecord;
  leaks?: Leak[];
}
interface Spot {
  frame: number;
  card: string;
}
/** Where something was hidden when a frame came, or a page was looked at. Null: nowhere in this game. */
export interface Spots {
  /** Of the other player, in the hand if possible: a card never shown so far, and one of which only a copy was. */
  secret: (Spot & { place: number; zone: 'hand' | 'life' | 'deck' }) | null;
  copy: (Spot & { place: number; zone: 'hand' | 'life' | 'deck' }) | null;
  /** This player's own cards that they had not seen where they were. */
  deck: (Spot & { place: number }) | null;
  life: (Spot & { place: number }) | null;
  /** Of the other deck, never shown so far, and named in no text of a card that is no secret. */
  name: (Spot & { name: string }) | null;
  page: { look: number; card: string; name: string } | null;
  /** A move from one hidden place to another, of a card of which a copy was shown. Step 0 is the start. */
  log: (Spot & { step: number; event: number }) | null;
}
export interface Answer extends Spots {
  problems: string[];
  /** Positions compared, and names looked for in the pages. */
  states: number;
  names: number;
  /** For each of `leaks`, what was found in it. */
  found: string[][];
}

/** In a file: a question is many megabytes, and a pipe that big was seen to stop half-way. */
function ask(question: Question): Answer {
  const folder = mkdtempSync(join(tmpdir(), 'wire-check-'));
  try {
    const file = join(folder, 'question.json');
    writeFileSync(file, JSON.stringify(question));
    const answer = execFileSync(
      'node',
      ['--import', 'tsx', 'app/e2e-friends/wire-check.ts', file],
      { maxBuffer: 1 << 28, timeout: 60_000 },
    );
    return JSON.parse(answer.toString()) as Answer;
  } finally {
    rmSync(folder, { recursive: true });
  }
}

type Snapshot = Extract<GameServerMsg, { t: 'state' }>['snapshot'];
interface Skeleton {
  state: { cards: Record<string, { card: string }> };
  hidden: Record<string, string>;
}

/** A leak of each kind (null: this game has no place for one), and what has to be said of it. */
function leaksFor(
  { frames, looks, me }: Question,
  { secret, copy, deck, life, name, log, page }: Answer,
): { kind: string; leak: Leak | null; says: string[] }[] {
  const them = me === 'p1' ? 'p2' : 'p1';
  const out: ReturnType<typeof leaksFor> = [];
  function inFrame<T extends Spot>(
    kind: string,
    spot: T | null,
    says: (spot: T) => string | string[],
    plant: (snapshot: Snapshot, spot: T) => void,
  ): void {
    if (!spot) return void out.push({ kind, leak: null, says: [] });
    const msg = JSON.parse(frames[spot.frame]!.text) as Extract<GameServerMsg, { t: 'state' }>;
    plant(msg.snapshot, spot);
    out.push({
      kind,
      leak: { frame: spot.frame, text: JSON.stringify(msg) },
      says: [says(spot)].flat().map((x) => `frame ${spot.frame} (game, state): ${x}`),
    });
  }
  const turnUp = (card: { card: string | null }, id: string) => {
    card.card = id;
  };
  const inSkeleton = (snapshot: Snapshot, place: string, card: string) => {
    const { hidden, state } = snapshot.search.skeleton as unknown as Skeleton;
    const [id] = Object.entries(hidden).find(
      ([, at]) => at === place || (place.endsWith('.') && at.startsWith(place)),
    )!;
    turnUp(state.cards[id]!, card);
  };

  for (const [kind, spot] of [
    ['a new card', secret],
    ['one more copy', copy],
  ] as const) {
    const says = ({ card, zone }: NonNullable<typeof spot>) => `${card} in ${them}'s ${zone}`;
    for (const part of ['view', 'search'] as const)
      inFrame(
        `${kind}, ${part}`,
        spot,
        (at) => `${says(at)}${part === 'view' ? '' : ' (search)'}`,
        (snapshot, { card, zone, place }) => {
          const cards = snapshot[part].zones[them][zone];
          // The hand is not told in its order.
          turnUp(zone === 'hand' ? cards.find((c) => c.card === null)! : cards[place]!, card);
        },
      );
    inFrame(
      `${kind}, skeleton`,
      spot,
      (at) => `${says(at)} (skeleton)`,
      (snapshot, { card, zone, place }) =>
        inSkeleton(snapshot, `${them}.${zone}.${zone === 'hand' ? '' : place}`, card),
    );
  }
  for (const [zone, spot] of [
    ['deck', deck],
    ['life', life],
  ] as const) {
    const says = ({ card }: Spot) => `${card} in ${me}'s ${zone}`;
    inFrame(`own ${zone}, face up`, spot, says, ({ view }, { place, card }) =>
      turnUp(view.zones[me][zone][place]!, card),
    );
    inFrame(`own ${zone}, known`, spot, says, ({ view }, { place, card }) => {
      (view.known as Record<string, string>)[`${me}.${zone}.${place}`] = card;
    });
    inFrame(
      `own ${zone}, skeleton`,
      spot,
      (at) => `${says(at)} (skeleton)`,
      (snapshot, { place, card }) => inSkeleton(snapshot, `${me}.${zone}.${place}`, card),
    );
  }
  inFrame(
    'a name in the question',
    name,
    // Found twice: by the search for names anywhere, and by the rule about questions.
    (at) => [at.name, `${at.name} in the question`],
    ({ view }, at) => {
      (view as { decision: unknown }).decision = { ...view.decision, prompt: `${at.name}?` };
    },
  );
  inFrame(
    'one more copy, log',
    log,
    ({ card, step }) => `${card} in the log at ${step}`,
    (snapshot, { step, event, card }) => {
      [snapshot.log.start, ...snapshot.log.events][step]![event]!.card = card;
    },
  );
  // A test may look at no page.
  if (looks.length)
    for (const what of ['card', 'name'] as const) {
      const look = page && looks[page.look]!;
      out.push({
        kind: `the ${what} on the page`,
        leak: page && { look: page.look, html: `${look!.html}<p>${page[what]}</p>` },
        says: page ? [`the page after frame ${look!.after - 1}: ${page[what]}`] : [],
      });
    }
  return out;
}

/** Of a whole game without rewinds: all frames from its start on, whatever browser they came to. */
export function expectNothingHidden({ name, frames, looks, over }: Player): void {
  const messages = frames.map(({ text }) => JSON.parse(text) as GameServerMsg);
  const { seat } = messages.find((msg) => msg.t === 'state')!;
  const question = { me: seat, frames, looks, record: over!.record };
  const answer = ask(question);
  expect(answer.problems, `what ${name} was not to know`).toEqual([]);
  expect(answer.states).toBeGreaterThan(20);
  if (looks.length) expect(answer.names).toBeGreaterThan(20);

  // And it would have been found, each kind of it, in this very game.
  const planted = leaksFor(question, answer);
  expect(planted.filter(({ leak }) => !leak).map(({ kind }) => kind)).toEqual([]);
  const { found } = ask({ ...question, leaks: planted.map(({ leak }) => leak!) });
  for (const [i, { kind, says }] of planted.entries())
    expect(found[i], kind).toEqual(expect.arrayContaining(says));
}
