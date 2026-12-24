import { CALL_MS } from './timing.ts';

/**
 * What a call to another Durable Object gives, or null if it fails or takes too long (`CALL_MS`).
 * Only `line` is logged: the error itself may say more than a log should hold.
 */
export async function within<T>(call: () => Promise<T>, line: string): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      call(),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), CALL_MS);
      }),
    ]);
  } catch {
    console.error(line);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
