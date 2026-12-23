import { applyUpdate, waitingUpdate } from '../update/updates.ts';

/** Gets the new build: the one already waiting, or whatever the site has now. */
export function reload(): void {
  if (waitingUpdate()) applyUpdate();
  else window.location.reload();
}
