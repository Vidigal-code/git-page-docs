import type { ReadyAiChatServer } from '@/entities/docs';
import { LlmError } from './llm-error';

/** How a question proves who asks: the cookie the browser adds by itself, or a JWT sent in a header. */
export type ServerSession = { readonly kind: 'cookie' } | { readonly kind: 'token'; readonly token: string };

const TOKEN_TIMEOUT_MS = 10_000;
const SIGNED_OUT_STATUSES: ReadonlySet<number> = new Set([401, 403]);

async function requestToken(endpoint: string): Promise<string | null> {
    let response: Response;
    try {
        response = await fetch(endpoint, {
            credentials: 'include',
            cache: 'no-store',
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(TOKEN_TIMEOUT_MS),
        });
    } catch {
        throw new LlmError('The token endpoint could not be reached.', 0);
    }
    if (SIGNED_OUT_STATUSES.has(response.status)) return null;
    if (!response.ok) throw new LlmError('The token endpoint failed.', response.status);
    const body: unknown = await response.json().catch(() => null);
    const token = (body as { token?: unknown } | null)?.token;
    if (typeof token !== 'string' || !token) throw new LlmError('The token endpoint answered without a token.');
    return token;
}

function readStoredToken(storageKey: string): string | null {
    return window.sessionStorage.getItem(storageKey) ?? window.localStorage.getItem(storageKey);
}

/**
 * The session of the reader, or null when nobody is signed in. A token is read
 * for each question and never kept. A cookie cannot be read by the page, so
 * only the answer of the server tells whether it is still good.
 */
export async function readServerSession({ tokenEndpoint, tokenStorageKey }: ReadyAiChatServer): Promise<ServerSession | null> {
    if (!tokenEndpoint && !tokenStorageKey) return { kind: 'cookie' };
    const token = tokenEndpoint ? await requestToken(tokenEndpoint) : readStoredToken(tokenStorageKey as string);
    return token ? { kind: 'token', token } : null;
}
