/**
 * Setup in a dialog, for Home (owner's slice 10): the same quick start, details and summary as
 * the Play page, so a game starts from Home without a stop at the setup page. Start opens the
 * game at its own address, so a reload or the Back button behaves as for any other game.
 */
import { useEffect, useRef } from 'react';
import { navigate } from '../../router.tsx';
import { PlaySetup, queryOfChoice, type SetupChoice } from './Setup.tsx';

export default function QuickPlay({
  preset,
  onClose,
}: {
  preset: Partial<SetupChoice>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the dialog.
    if (!d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="setup setup-dialog"
      aria-label="Play a game"
      data-testid="quick-play"
      onClose={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current!.close();
      }}
    >
      <div className="setup-dialog-head">
        <button type="button" className="btn small" onClick={() => ref.current!.close()}>
          Close
        </button>
      </div>
      <PlaySetup
        preset={preset}
        loading={false}
        error={null}
        onStart={(c) => navigate(`/play${queryOfChoice(c)}&start=1`)}
      />
    </dialog>
  );
}
