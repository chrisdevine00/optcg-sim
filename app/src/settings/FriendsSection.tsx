import { FRIENDS_URL } from '../friends/config.ts';
import { Link } from '../router.tsx';

/**
 * The way to Friends on a device that has not joined, where the header has no link: an installed app has
 * no address bar to open a group's link in. Nothing in a build without a friends server. `url`: for tests.
 */
export function FriendsSection({ url = FRIENDS_URL }: { url?: string }) {
  if (url === '') return null;
  return (
    <section aria-labelledby="set-friends">
      <h2 id="set-friends">Friends</h2>
      <p>
        To play with friends on this device, <Link to="/friends">open Friends</Link> and paste your
        group's link.
      </p>
    </section>
  );
}
