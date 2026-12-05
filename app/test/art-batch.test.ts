/**
 * Image results are applied in batches (app/src/art/batch.ts): the scans of one screen of the card
 * browser finish one by one, and one render per scan made the `/cards` route fail its Lighthouse
 * bound on the hosted runners (DECISIONS 2026-12-04). Deterministic: a fake clock, no sleeps.
 *
 * Reverts, each failing a test below: running a callback at once (the "held" test); one timer per
 * callback, or a window restarted by each arrival (the "one window" test); running out of order
 * (the "order" test); a callback queued during a flush joining that flush (the "next window" test).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ART_BATCH_MS, createBatcher } from '../src/art/batch.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createBatcher', () => {
  it('holds a result until the window ends', () => {
    const batch = createBatcher(ART_BATCH_MS);
    const ran: number[] = [];
    batch(() => ran.push(1));
    expect(ran).toEqual([]);
    vi.advanceTimersByTime(ART_BATCH_MS - 1);
    expect(ran).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(ran).toEqual([1]);
  });

  it('applies everything that arrived in one window together, in one timer', () => {
    const batch = createBatcher(ART_BATCH_MS);
    const ran: number[] = [];
    for (let i = 0; i < 100; i++) {
      batch(() => ran.push(i));
      vi.advanceTimersByTime(0.5);
    }
    // 100 arrivals over 50 ms: one timer is waiting, and the window is measured from the first.
    expect(vi.getTimerCount()).toBe(1);
    expect(ran).toEqual([]);
    vi.advanceTimersByTime(ART_BATCH_MS - 50);
    expect(ran).toHaveLength(100);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the order of arrival, so the last result for a face wins', () => {
    const batch = createBatcher(ART_BATCH_MS);
    let state = 'loading';
    batch(() => (state = 'failed'));
    batch(() => (state = 'image'));
    vi.advanceTimersByTime(ART_BATCH_MS);
    expect(state).toBe('image');
  });

  it('starts a new window for a result queued while a batch runs, and for later arrivals', () => {
    const batch = createBatcher(ART_BATCH_MS);
    const ran: string[] = [];
    batch(() => {
      ran.push('first');
      batch(() => ran.push('queued during the flush'));
    });
    vi.advanceTimersByTime(ART_BATCH_MS);
    expect(ran).toEqual(['first']);
    vi.advanceTimersByTime(ART_BATCH_MS);
    expect(ran).toEqual(['first', 'queued during the flush']);
    batch(() => ran.push('later'));
    vi.advanceTimersByTime(ART_BATCH_MS);
    expect(ran).toEqual(['first', 'queued during the flush', 'later']);
  });
});
