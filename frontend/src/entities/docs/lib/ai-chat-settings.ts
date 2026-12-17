import { normalizeAutoLockSeconds } from "@/shared/lib/auto-lock-seconds";
import type { LoadedDocsData } from "../model/types/docs";
import type { GitPageDocsConfig } from "../model/types/config";

type SiteConfig = Partial<GitPageDocsConfig["site"]>;
type ServerConfig = NonNullable<SiteConfig["aiChatServer"]>;

export interface ReadyAiChatServer extends ServerConfig {
  readonly kind: "ready";
  readonly model: string;
}

/** The server of the site, or the field of its configuration that cannot be used. */
export type AiChatServer = ReadyAiChatServer | { readonly kind: "invalid"; readonly field: keyof ServerConfig };

export interface AiChatSettings {
  readonly eraseOnLock: boolean;
  /** Idle seconds before the chat locks; 0 never locks. */
  readonly autoLockSeconds: number;
  readonly server?: AiChatServer;
}

const DEFAULT_SERVER_MODEL = "default";
const LOCAL_HOSTS: ReadonlySet<string> = new Set(["localhost", "127.0.0.1", "[::1]"]);
/** A path of this site; `//host` and `/\host` would leave it. */
const SITE_PATH = /^\/(?![/\\])/;

/** An address a token may be sent to: encrypted on the way, or this computer. */
function isSafeAddress(value: unknown): boolean {
  if (typeof value !== "string" || !URL.canParse(value)) return false;
  const { protocol, hostname, username, password } = new URL(value);
  if (username || password) return false;
  return protocol === "https:" || (protocol === "http:" && LOCAL_HOSTS.has(hostname));
}

function isSafeAddressOrPath(value: unknown): boolean {
  return (typeof value === "string" && SITE_PATH.test(value)) || isSafeAddress(value);
}

function resolveServer(config: ServerConfig): AiChatServer {
  if (!isSafeAddress(config.url)) return { kind: "invalid", field: "url" };
  for (const field of ["tokenEndpoint", "loginUrl"] as const) {
    if (config[field] !== undefined && !isSafeAddressOrPath(config[field])) return { kind: "invalid", field };
  }
  return {
    ...config,
    kind: "ready",
    model: config.model || DEFAULT_SERVER_MODEL,
  };
}

/** Settings that decide where the key or the token of the reader goes. */
type ProtectedSettings = Pick<SiteConfig, "aiChatServer" | "aiChatEraseOnLock" | "aiChatAutoLockSeconds">;

/** The downloaded configuration with the chat settings of the site itself, which no download may replace. */
export function keepOwnAiChatSettings(downloaded: GitPageDocsConfig, own: SiteConfig): GitPageDocsConfig {
  const { aiChatServer, aiChatEraseOnLock, aiChatAutoLockSeconds } = own;
  const settings: ProtectedSettings = { aiChatServer, aiChatEraseOnLock, aiChatAutoLockSeconds };
  return { ...downloaded, site: { ...downloaded.site, ...settings } };
}

/**
 * Settings of the AI chat, read only from the configuration of the site itself.
 * A visited repository gets the defaults: it could otherwise name a server of
 * its own and receive the access token of the reader, or turn the erasing off.
 */
export function resolveAiChatSettings(
  site: SiteConfig,
  repository: Pick<LoadedDocsData["activeRepository"], "source">,
): AiChatSettings {
  const trusted = repository.source === "local" ? site : {};
  const settings: AiChatSettings = {
    eraseOnLock: trusted.aiChatEraseOnLock !== false,
    autoLockSeconds: normalizeAutoLockSeconds(trusted.aiChatAutoLockSeconds),
  };
  return trusted.aiChatServer ? { ...settings, server: resolveServer(trusted.aiChatServer) } : settings;
}
