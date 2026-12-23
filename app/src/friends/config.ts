/** The friends server's origin, `https://…`, or '' in a build without one. Checked by the build (scripts/friends-url.ts). */
export const FRIENDS_URL: string = (import.meta.env.VITE_FRIENDS_URL as string | undefined) ?? '';
