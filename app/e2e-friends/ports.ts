/** The ports of the test with the real server, to be moved by its variable. */
export const SERVER_PORT = Number(process.env.E2E_FRIENDS_SERVER_PORT ?? 8797);
export const CONTROL_PORT = SERVER_PORT + 1;
