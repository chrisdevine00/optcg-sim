/**
 * The real friends server for the tests (playwright.friends.config.ts), run by tsx: `wrangler dev`, on this
 * machine only. Its storage starts empty, and its group secret is made up anew on every run.
 *
 * A test can take the server away and bring it back, with everything it had saved, over a second port:
 * `POST /stop`, `POST /start` (`?data=` starts it as a build of other cards), `GET /secret`.
 *
 * wrangler stays in this process's group, so it goes when Playwright stops the group.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { dataVersion } from '../../scripts/data-version.ts';
import { CONTROL_PORT, SERVER_PORT, STATE_FOLDER } from './ports.ts';

const root = resolve(import.meta.dirname, '../..');
const state = join(root, STATE_FOLDER);
const wrangler = join(
  createRequire(import.meta.url).resolve('wrangler/package.json'),
  '../bin/wrangler.js',
);
const secret = `made-up-${randomBytes(16).toString('hex')}`;

let child: ChildProcess | null = null;

/** By itself or by a signal: then it has no exit code. */
const ended = ({ exitCode, signalCode }: ChildProcess): boolean =>
  exitCode !== null || signalCode !== null;

const answers = (): Promise<boolean> =>
  fetch(`http://localhost:${SERVER_PORT}/`).then(
    (r) => r.ok,
    () => false,
  );

async function start(data = dataVersion()): Promise<void> {
  if (child) return;
  const started = spawn(
    process.execPath,
    [
      wrangler,
      'dev',
      '--local',
      ...['--port', String(SERVER_PORT)],
      // Any free one: another `wrangler dev` may have the usual one.
      ...['--inspector-port', '0'],
      ...['--persist-to', state],
      ...['--var', `DATA_VERSION:${data}`, `GROUP_SECRET:${secret}`],
      ...['--show-interactive-dev-session', 'false'],
      ...['--log-level', 'warn'],
    ],
    {
      cwd: join(root, 'server'),
      stdio: ['ignore', 'inherit', 'inherit'],
      // Nothing is asked of, or told to, Cloudflare.
      env: {
        ...process.env,
        WRANGLER_SEND_METRICS: 'false',
        WRANGLER_HIDE_BANNER: 'true',
        CLOUDFLARE_CF_FETCH_ENABLED: 'false',
      },
    },
  );
  child = started;
  while (!(await answers())) {
    if (ended(started)) {
      if (child === started) child = null;
      throw new Error('wrangler dev has ended');
    }
    await new Promise((done) => setTimeout(done, 100));
  }
}

async function stop(): Promise<void> {
  const stopped = child;
  child = null;
  if (!stopped || ended(stopped)) return;
  await new Promise((done) => {
    stopped.once('exit', done);
    stopped.kill('SIGTERM');
  });
}

for (const signal of ['SIGTERM', 'SIGINT'] as const)
  process.on(signal, () => void stop().then(() => process.exit(0)));
// Whatever else ends this program: wrangler does not stay.
process.on('exit', () => child?.kill('SIGTERM'));

const control = createServer((request, response) => {
  const url = new URL(request.url!, 'http://localhost');
  const done =
    url.pathname === '/stop'
      ? stop()
      : url.pathname === '/start'
        ? start(url.searchParams.get('data') ?? undefined)
        : Promise.resolve();
  done.then(
    () => response.end(url.pathname === '/secret' ? secret : 'done'),
    (e: unknown) => {
      response.statusCode = 500;
      response.end(String(e));
    },
  );
});
// Before the storage is touched: if another run has one of the ports, this one ends here.
control.listen(CONTROL_PORT, 'localhost');
await once(control, 'listening');
if (await answers()) throw new Error(`Something else answers at port ${SERVER_PORT}`);
rmSync(state, { recursive: true, force: true });
await start();
