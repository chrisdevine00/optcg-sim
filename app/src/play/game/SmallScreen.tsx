/** Shown instead of the board in a window under its floor (PD-5). Few players see it: its own chunk. */
export default function SmallScreen({
  onHome,
  w,
  h,
}: {
  onHome: () => void;
  w: number;
  h: number;
}) {
  return (
    <main className="small-screen">
      <h1>The board needs a bigger screen</h1>
      <p>
        Games are played on a tablet or computer (at least 968 × 590). This window is {w} × {h}.
      </p>
      <button type="button" className="btn primary" onClick={onHome}>
        Back to Home
      </button>
    </main>
  );
}
