/** The native modal of the game's dialogs, and what one says when its own code did not load. */
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export function Modal({
  title,
  children,
  onClose,
  wide = false,
  className = '',
  style,
  tapAway = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  className?: string;
  style?: CSSProperties;
  /** A tap outside closes it. */
  tapAway?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // showModal focuses the first control (the ✕); the dialog's intended button takes focus.
    d?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'wide' : ''} ${className}`}
      style={style}
      aria-labelledby="modal-title"
      // (Its contents fill it, so a press on the dialog itself is one on the backdrop.)
      onClick={tapAway ? (e) => e.target === e.currentTarget && onClose() : undefined}
      onCancel={(e) => {
        // A dialog opened from this one, or a file picker in it, sends its own up to here.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="iconbtn" aria-label="Close (Escape)" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}

export function LoadFailed({
  text,
  onAgain,
  onClose,
}: {
  text: string;
  onAgain: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <p role="alert">{text}</p>
      <div className="row end">
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
        <button
          type="button"
          className="btn primary"
          onClick={(e) => {
            // This button goes: the focus stays in the dialog.
            e.currentTarget.closest('dialog')?.querySelector('button')?.focus();
            onAgain();
          }}
        >
          Try again
        </button>
      </div>
    </>
  );
}
