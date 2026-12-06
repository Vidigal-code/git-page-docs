// Browser-safe security entry: encrypted vault + web storage.
// Excludes FileVaultStorage (node:fs) and SessionSecret (node:crypto).
export { EncryptedCredentialVault } from "./credential-vault";
export type { VaultStorage } from "./credential-vault";
export { SessionPasswordGate } from "./password-gate";
export type { PasswordPrompt, SessionPasswordGateOptions } from "./password-gate";
export { WebStorageVaultStorage } from "./web-storage-vault-storage";
export { redactSecrets } from "./redact-secrets";
