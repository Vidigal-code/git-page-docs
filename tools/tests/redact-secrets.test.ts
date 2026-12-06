import { describe, expect, it } from "vitest";
import { redactSecrets } from "../src/security/redact-secrets";

describe("redactSecrets", () => {
  it("replaces every occurrence of each secret", () => {
    const text = "401 invalid key sk-abc123456 (sk-abc123456) and g-key-987654";
    expect(redactSecrets(text, ["sk-abc123456", "g-key-987654"])).toBe(
      "401 invalid key [redacted] ([redacted]) and [redacted]",
    );
  });

  it("ignores empty and missing secrets", () => {
    expect(redactSecrets("nothing to hide", ["", undefined, "   "])).toBe("nothing to hide");
  });

  it("redacts the longest secret first when one contains another", () => {
    expect(redactSecrets("token sk-abc123456-extended", ["sk-abc123456", "sk-abc123456-extended"])).toBe(
      "token [redacted]",
    );
  });
});
