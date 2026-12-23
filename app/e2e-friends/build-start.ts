/**
 * Run by global-setup.ts through tsx (the engine's packages import JSON, which Playwright's loader does
 * not accept): writes what Ana is sent when her game with Ben starts, as the server makes it.
 */
import '../../test-setup/scripts.ts';
import { mkdirSync, writeFileSync } from 'node:fs';
import type { GameServerMsg } from '../../server/src/protocol.ts';
import { snapshotFor } from '../../server/src/snapshot.ts';
import { GameSession } from '../src/session/index.ts';
import { lookup, metaDecks } from '../test/support.ts';
import { START_FILE } from './start-file.ts';

const [p1, p2] = metaDecks();
const game = new GameSession(
  lookup,
  { setup: { seed: 1, entropy: 'ab'.repeat(16), decks: { p1: p1!, p2: p2! } } },
  { p1: 'human', p2: 'human' },
);
const start: GameServerMsg = {
  t: 'state',
  seat: 'p1',
  snapshot: snapshotFor(game, 'p1', { p1: 'Ana', p2: 'Ben' }),
};
mkdirSync('.cache/e2e-friends', { recursive: true });
writeFileSync(START_FILE, JSON.stringify(start));
