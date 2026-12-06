import { inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { SessionSecret } from "../src/security/session-secret";

const API_KEY = "sk-test-1234567890";

describe("SessionSecret", () => {
  it("returns the sealed value on reveal", () => {
    expect(SessionSecret.seal(API_KEY).reveal()).toBe(API_KEY);
  });

  it("never exposes the value through serialization or inspection", () => {
    const secret = SessionSecret.seal(API_KEY);
    const dumps = [JSON.stringify({ secret }), inspect(secret, { showHidden: true, depth: 5 }), String(secret)];
    for (const dump of dumps) expect(dump).not.toContain(API_KEY);
    expect(Object.keys(secret)).toEqual([]);
  });

  it("refuses to reveal after being destroyed", () => {
    const secret = SessionSecret.seal(API_KEY);
    secret.destroy();
    expect(() => secret.reveal()).toThrowError(/destroyed/i);
  });
});
