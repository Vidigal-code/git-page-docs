import { HOME_MEDIA_PROVIDERS, type HomeMediaProvider } from "../../model/types/home";

/** The sites whose addresses a known platform plays, each with the platform that plays it. */
const PROVIDER_HOSTS: ReadonlyArray<readonly [host: string, provider: HomeMediaProvider]> = [
  ["youtube.com", "youtube"],
  ["youtu.be", "youtube"],
  ["youtube-nocookie.com", "youtube"],
  ["vimeo.com", "vimeo"],
  ["spotify.com", "spotify"],
  ["soundcloud.com", "soundcloud"],
  ["bandcamp.com", "bandcamp"],
  ["deezer.com", "deezer"],
  ["tiktok.com", "tiktok"],
  ["x.com", "x"],
  ["twitter.com", "x"],
  ["linkedin.com", "linkedin"],
  ["instagram.com", "instagram"],
];

export function isHomeMediaProvider(value: unknown): value is HomeMediaProvider {
  return HOME_MEDIA_PROVIDERS.includes(value as HomeMediaProvider);
}

/** The platform that plays `url`, told by its site; nothing for a file or for a site no platform here plays. */
export function detectHomeMediaProvider(url: string): HomeMediaProvider | undefined {
  if (!URL.canParse(url)) return undefined;
  const { hostname } = new URL(url);
  return PROVIDER_HOSTS.find(([host]) => hostname === host || hostname.endsWith(`.${host}`))?.[1];
}
