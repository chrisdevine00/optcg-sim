/** The ports of the test with the real server, to be moved by its variable. */
export const SERVER_PORT = Number(process.env.E2E_FRIENDS_SERVER_PORT ?? 8797);
export const CONTROL_PORT = SERVER_PORT + 1;
/** What that server saves. Of this port alone: it is emptied at the start, and another run may be on. */
export const STATE_FOLDER = `.cache/e2e-friends/real-state-${SERVER_PORT}`;
