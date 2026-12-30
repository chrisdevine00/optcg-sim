/** How many copies: − 4 +, the count between the two (owner, 2026-12-30). */
export function Copies({
  name,
  n,
  most,
  onRemove,
  onAdd,
  stop = true,
  className = '',
}: {
  /** What is counted, for a screen reader. */
  name: string;
  n: number;
  /** As many as there can be: + is off from there. */
  most: number;
  onRemove: () => void;
  onAdd: (() => void) | undefined;
  /** The buttons are Tab stops (a row of the deck list has keys of its own). */
  stop?: boolean;
  className?: string;
}) {
  const none = n === 0;
  const full = n >= most || !onAdd;
  const tab = stop ? undefined : -1;
  return (
    <span className={`copies ${className}`} role="group" aria-label={`Copies of ${name}`}>
      {/* (Not `disabled`, which would drop the focus at the last copy.) */}
      <button
        type="button"
        tabIndex={tab}
        aria-label={`Remove one ${name}`}
        aria-disabled={none || undefined}
        onClick={() => !none && onRemove()}
      >
        <i aria-hidden="true" />
      </button>
      <output className={n > most ? 'danger' : undefined}>{n}</output>
      <button
        type="button"
        tabIndex={tab}
        aria-label={`Add one ${name}`}
        aria-disabled={full || undefined}
        onClick={() => !full && onAdd!()}
      >
        <i aria-hidden="true" className="plus" />
      </button>
    </span>
  );
}
