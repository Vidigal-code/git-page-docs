/** `site.aiChatAutoLockSeconds` default; 0 disables the auto-lock. */
export const DEFAULT_AUTO_LOCK_SECONDS = 10;

/** Config values are untrusted: anything that is not a finite number >= 0 means the default. */
export function normalizeAutoLockSeconds(value: unknown): number {
    const candidate = typeof value === 'string' ? Number(value) : value;
    if (typeof candidate !== 'number' || !Number.isFinite(candidate) || candidate < 0) {
        return DEFAULT_AUTO_LOCK_SECONDS;
    }
    return Math.round(candidate);
}
