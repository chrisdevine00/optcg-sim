/**
 * The number of the message format between the app and the server (protocol.ts), a part of the build stamp.
 * Raise it by one with every change of a message: the engine's version and the cards' do not change then,
 * and a page and a server of different builds would take each other for the same. protocol.test.ts fails
 * until it is raised.
 *
 * Only a game's `hello` carries it. The shape of `hello` and of `refused` must never change: they are how
 * two builds find out that they differ.
 */
export const PROTOCOL = 1;
