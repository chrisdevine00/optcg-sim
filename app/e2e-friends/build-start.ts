/**
 * Run by global-setup.ts through tsx (the engine's packages import JSON, which Playwright's loader does
 * not accept): writes what Ana is sent when her game with Ben starts, and when it is over, as the server
 * makes it.
 */
import '../../test-setup/scripts.ts';
import { mkdirSync, writeFileSync } from 'node:fs';
import type { GameServerMsg } from '../../server/src/protocol.ts';
import { snapshotFor } from '../../server/src/snapshot.ts';
import { GameSession } from '../src/session/index.ts';
import { lookup, metaDecks } from '../test/support.ts';
import { playOn } from '../test/friends/support.ts';
import { ENDS_FILE, START_FILE, THEIRS_FILE, type Ends } from './start-file.ts';

const [p1, p2] = metaDecks();
const newGame = () =>
  new GameSession(
    lookup,
    { setup: { seed: 1, entropy: 'ab'.repeat(16), decks: { p1: p1!, p2: p2! }, dice: true } },
    { p1: 'human', p2: 'human' },
  );
const stateOf = (game: GameSession): GameServerMsg => ({
  t: 'state',
  seat: 'p1',
  snapshot: snapshotFor(game, 'p1', { p1: 'Ana', p2: 'Ben' }),
});

const whole = newGame();
playOn(whole, 1);
const left = newGame();
playOn(left, 1, (g) => g.actionCount >= 42);
const theirs = newGame();
playOn(theirs, 1, (g) => g.actionCount >= 42 && g.view('p1').turn.activePlayer === 'p2');
const none = { draw: 'bothLost' } as const;
// A build that cannot play the game on has no positions of it to give.
const { final: _final, ...record } = left.exportRecord();
const ends: Ends = {
  rules: [
    stateOf(whole),
    {
      t: 'over',
      result: whole.view('p1').result!,
      reason: 'rules',
      record: whole.exportRecord(),
    },
  ],
  ended: [stateOf(left), { t: 'over', result: none, reason: 'ended', record: left.exportRecord() }],
  updated: [{ t: 'over', result: none, reason: 'updated', record: { ...record, snapshots: [] } }],
};
mkdirSync('.cache/e2e-friends', { recursive: true });
writeFileSync(START_FILE, JSON.stringify(stateOf(newGame())));
writeFileSync(THEIRS_FILE, JSON.stringify(stateOf(theirs)));
writeFileSync(ENDS_FILE, JSON.stringify(ends));
