import { Link } from './router.tsx';

export function Footer() {
  return (
    <footer className="site-footer">
      OPTCG Sim is an unofficial, non-commercial fan tool, not affiliated with or endorsed by
      Bandai, Shueisha, or Toei Animation. One Piece and all card names, text, and art belong to
      their respective owners.
      {/* (Safari draws an ordinary space here with no width.) */}
      {'\u00a0'}
      <Link to="/about">About</Link>
    </footer>
  );
}
