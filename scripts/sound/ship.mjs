/**
 * Puts the sounds the owner chose (docs/design/sound.md) into the app, from what build.mjs made:
 * node scripts/sound/ship.mjs <the same folder>. Mono AAC in an M4A, which Safari and Chrome both
 * play. Needs a Mac (afconvert).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
/** The game's name for a moment, and the choice made for it. */
const CHOSEN = {
  shuffle: 'c-cards.shuffle',
  deal: 'c-cards.deal',
  draw: 'c-cards.draw',
  play: 'c-cards.place',
  flip: 'c-cards.flip',
  don: 'c-cards.don',
  rest: 'c-cards.rest',
  dicePick: 'd-table.dicePick',
  diceThrow: 'd-table.diceThrow',
  diceHit: 'd-table.diceHit',
  diceSettle: 'd-table.diceSettle',
  attack: 'b-air.attack',
  block: 'b-drums.block',
  counter: 'b-arcade.counter',
  effect: 'b-arcade.effect',
  ko: 'b-arcade.ko',
  trigger: 'b-arcade.trigger',
  hit: 'p-hit.crunch',
  turn: 't-turn.inOut',
  win: 'e-win.crowd',
  loss: 'e-loss.stadium',
  step: 'e-step.brightFull',
  notYet: 'e-notYet.buzz',
};
const made = path.join(process.argv[2], 'build/out');
const to = path.join(import.meta.dirname, '../../app/src/sound/files');
fs.mkdirSync(to, { recursive: true });
for (const f of fs.readdirSync(to)) if (f.endsWith('.m4a')) fs.rmSync(path.join(to, f));
let bytes = 0;
for (const [cue, set] of Object.entries(CHOSEN)) {
  const takes = fs.readdirSync(made).filter((f) => f.startsWith(set + '.'));
  if (!takes.length) throw new Error(`${set} was not made`);
  takes.forEach((f, i) => {
    const out = path.join(to, `${cue}.${i + 1}.m4a`);
    execFileSync('afconvert', [
      ...['-f', 'm4af', '-d', 'aac', '-b', '64000'],
      ...[path.join(made, f), out],
    ]);
    bytes += fs.statSync(out).size;
  });
  console.log(cue, set, takes.length);
}
console.log(`${Math.round(bytes / 1024)} KB`);
