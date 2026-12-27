/** Shown instead of the board in a window under its floor (PD-5). The game waits as it is. */
export function SmallScreen({
  onHome,
  onAgain,
  w,
  h,
}: {
  onHome: () => void;
  /** The mat, which fits here, did not load: this tries again. */
  onAgain?: () => void;
  w: number;
  h: number;
}) {
  const phone = w > h && h < 600;
  if (onAgain)
    return (
      <main className="small-screen">
        <h1>The board did not load</h1>
        <button type="button" className="btn primary" onClick={onAgain}>
          Try again
        </button>
        <button type="button" className="btn" onClick={onHome}>
          Back to Home
        </button>
      </main>
    );
  return (
    <main className="small-screen">
      <h1>{phone ? 'Turn your phone upright' : 'The board needs a bigger screen'}</h1>
      {!phone && (
        <p>
          This is played on a tablet or computer (at least 968 × 590). This window is {w} × {h}.
        </p>
      )}
      <button type="button" className="btn" onClick={onHome}>
        Back to Home
      </button>
    </main>
  );
}
