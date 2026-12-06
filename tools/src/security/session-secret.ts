import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { inspect } from "node:util";
import { SecurityError } from "../errors/app-error";

const CIPHER = "aes-256-gcm";
const KEY_BYTES = 32;
const IV_BYTES = 12;
const REDACTED = "[redacted]";

/**
 * A secret that lives only in this process and is never written anywhere.
 * It is kept sealed with AES-256-GCM under a random one-time key and decrypted
 * on each `reveal()`, so a heap snapshot, a log line or a serialized object
 * does not carry the value. `destroy()` zero-fills the key material.
 */
export class SessionSecret {
  readonly #key: Buffer;
  readonly #iv: Buffer;
  readonly #ciphertext: Buffer;
  readonly #authTag: Buffer;
  #destroyed = false;

  private constructor(plaintext: string) {
    this.#key = randomBytes(KEY_BYTES);
    this.#iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(CIPHER, this.#key, this.#iv);
    this.#ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    this.#authTag = cipher.getAuthTag();
  }

  static seal(plaintext: string): SessionSecret {
    return new SessionSecret(plaintext);
  }

  /** The decrypted value; use it at the call site and do not store it. */
  reveal(): string {
    if (this.#destroyed) throw new SecurityError("The session secret was destroyed.");
    const decipher = createDecipheriv(CIPHER, this.#key, this.#iv);
    decipher.setAuthTag(this.#authTag);
    return Buffer.concat([decipher.update(this.#ciphertext), decipher.final()]).toString("utf8");
  }

  destroy(): void {
    for (const buffer of [this.#key, this.#iv, this.#ciphertext, this.#authTag]) buffer.fill(0);
    this.#destroyed = true;
  }

  toString(): string {
    return REDACTED;
  }

  toJSON(): string {
    return REDACTED;
  }

  [inspect.custom](): string {
    return REDACTED;
  }
}
