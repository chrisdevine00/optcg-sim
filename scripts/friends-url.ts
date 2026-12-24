/**
 * Where friend play's server is: `VITE_FRIENDS_URL`, from the environment or an `app/.env` file. The
 * build puts it in the app and writes it beside it (app/vite.config.ts), and the policy lets the app reach
 * what was written (scripts/csp.ts): it never asks the environment, which may be another one by then.
 * Without one, or with an empty one, the build is complete, and `/friends` says that friend play isn't
 * available.
 */
import { join } from 'node:path';
import { loadEnv } from 'vite';

/** In a build's folder: the origin it was made with, as JSON. Not a page file: no one precaches it. */
export const URL_FILE = '.vite/friends-url.json';

const APP = join(import.meta.dirname, '../app');

/** The origin, or '' for none. Anything else than an origin stops the build. */
export function checkFriendsUrl(raw: string | undefined, production: boolean): string {
  const value = raw?.trim() ?? '';
  if (value === '') return '';
  const url = URL.canParse(value) ? new URL(value) : null;
  const allowed =
    url?.protocol === 'https:' ||
    (!production && url?.protocol === 'http:' && url.hostname === 'localhost');
  if (!url || !allowed || url.href !== `${url.origin}/`)
    throw new Error(
      `VITE_FRIENDS_URL must be the friends server's origin, like https://friends.example.workers.dev, or not set at all. It is "${value}".`,
    );
  return url.origin;
}

/** For a build or a dev server in this Vite mode. */
export const friendsUrl = (mode: string): string =>
  checkFriendsUrl(loadEnv(mode, APP, 'VITE_FRIENDS_').VITE_FRIENDS_URL, mode === 'production');
