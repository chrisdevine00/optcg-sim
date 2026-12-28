/**
 * Before the tests of each file: the cards are loaded, as they are before the server takes a request
 * (cards.ts). It takes seconds on a slow machine, and would count against the first test's time limits.
 */
import { beforeAll } from 'vitest';
import { ready } from '../../src/cards.ts';

beforeAll(async () => void (await ready));
