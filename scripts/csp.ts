/**
 * Content-Security-Policy for the production build (M10 WP6). GitHub Pages cannot set headers, so the
 * policy is a `<meta http-equiv>` in `app/dist/index.html`, written after the build (`postbuild`).
 * The policy is built from the same list of art hosts the app uses (`IMAGE_SOURCES`), so a new host
 * is allowed in exactly one place. Only enabled sources are allowed: a switched-off host is blocked.
 * The friends server is allowed if the build has one: the build wrote down which (scripts/friends-url.ts).
 *
 *   tsx scripts/csp.ts [folder]    inserts the policy into index.html of the build in this folder
 *                                  (app/dist; idempotent)
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { IMAGE_SOURCES } from '../app/src/art/sources.ts';

type Source = { base: string; enabled: boolean };

/** The policy text for a set of image sources, and the friends server's origin ('' for none). */
export function buildCsp(sources: Record<string, Source> = IMAGE_SOURCES, friends = ''): string {
  const imgHosts = Object.values(sources)
    .filter((s) => s.enabled)
    .map((s) => new URL(s.base).origin);
  return [
    "default-src 'self'",
    "script-src 'self'",
    // React sets style attributes; the boot style in index.html is inline.
    "style-src 'self' 'unsafe-inline'",
    ['img-src', "'self'", 'data:', 'blob:', ...imgHosts].join(' '),
    "font-src 'self' data:",
    // The AI runs in module workers from the same origin.
    "worker-src 'self' blob:",
    // Named apart: for `connect-src`, not every browser takes an https origin for its WebSockets too.
    ["connect-src 'self'", ...(friends ? [friends, friends.replace(/^http/, 'ws')] : [])].join(' '),
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

const MARK = 'http-equiv="Content-Security-Policy"';

/** `html` with the policy meta as the first thing in `<head>` (a policy applies to what follows it). */
export function withCsp(html: string, csp: string = buildCsp()): string {
  if (html.includes(MARK)) return html;
  const tag = `<meta ${MARK} content="${csp}" />`;
  if (!/<head>/.test(html)) throw new Error('csp: no <head> in index.html');
  return html.replace(/<head>\s*/, (m) => `${m}${tag}\n    `);
}

if (process.argv[1] && import.meta.filename === realpathSync(process.argv[1])) {
  const dist = resolve(process.argv[2] ?? join(import.meta.dirname, '../app/dist'));
  const file = join(dist, 'index.html');
  // Here and not above: it loads Vite, which the tests that only read a policy do not need.
  const { URL_FILE } = await import('./friends-url.ts');
  const friends = JSON.parse(readFileSync(join(dist, URL_FILE), 'utf8')) as string;
  const csp = buildCsp(IMAGE_SOURCES, friends);
  writeFileSync(file, withCsp(readFileSync(file, 'utf8'), csp));
  console.log(`csp: wrote the policy into ${relative(process.cwd(), file)}`);
}
