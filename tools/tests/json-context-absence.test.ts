import { describe, expect, it } from "vitest";
import { jsonContextAbsence } from "../src/json-context/viewer";

const PASSWORD = { enabled: true, publicKey: "door-0123456789" };

describe("why a site is written no JSON context", () => {
  it("is nothing for a site that says nothing of it, which is written one", () => {
    expect(jsonContextAbsence({})).toBeUndefined();
    expect(jsonContextAbsence({ jsonContext: { enabled: true } })).toBeUndefined();
    expect(jsonContextAbsence(undefined)).toBeUndefined();
    expect(jsonContextAbsence("site")).toBeUndefined();
  });

  it("is that the site turned it off", () => {
    expect(jsonContextAbsence({ jsonContext: { enabled: false } })).toBe("disabled");
    expect(jsonContextAbsence({ jsonContext: { enabled: false }, docsAccess: PASSWORD })).toBe("disabled");
  });

  it("is that the site asks for a password: the file would be open to everyone", () => {
    expect(jsonContextAbsence({ docsAccess: PASSWORD })).toBe("passwordProtected");
  });

  it("is nothing for such a site once its settings include what only some readers may open", () => {
    expect(jsonContextAbsence({ docsAccess: PASSWORD, jsonContext: { include: { protectedPages: true } } })).toBeUndefined();
  });

  it("is nothing for a site whose password is off or was never set", () => {
    expect(jsonContextAbsence({ docsAccess: { enabled: false, publicKey: PASSWORD.publicKey } })).toBeUndefined();
    expect(jsonContextAbsence({ docsAccess: { enabled: true, publicKey: "  " } })).toBeUndefined();
    expect(jsonContextAbsence({ docsAccess: { enabled: true } })).toBeUndefined();
  });
});
