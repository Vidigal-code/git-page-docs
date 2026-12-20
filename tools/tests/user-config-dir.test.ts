import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  resolveUserConfigDir,
  USER_CONFIG_DIR_ENV_VAR,
  USER_CONFIG_DIR_NAME,
} from "../src/platform/user-config-dir";

const HOME = path.resolve("/home/ada");

describe("resolveUserConfigDir", () => {
  it("is the .gitpagedocs folder of the home directory", () => {
    expect(resolveUserConfigDir({ env: {}, homeDir: HOME })).toBe(path.join(HOME, ".gitpagedocs"));
    expect(USER_CONFIG_DIR_NAME).toBe(".gitpagedocs");
  });

  it("is the same folder whatever the platform keeps application data in", () => {
    const env = { APPDATA: path.resolve("/roaming"), XDG_CONFIG_HOME: path.resolve("/xdg") };

    expect(resolveUserConfigDir({ env, homeDir: HOME })).toBe(path.join(HOME, ".gitpagedocs"));
  });

  it("follows GITPAGEDOCS_CONFIG_DIR when it names a folder", () => {
    const override = path.resolve("/scratch/profile");

    expect(resolveUserConfigDir({ env: { [USER_CONFIG_DIR_ENV_VAR]: override }, homeDir: HOME })).toBe(override);
  });

  it("ignores an override that is blank", () => {
    expect(resolveUserConfigDir({ env: { [USER_CONFIG_DIR_ENV_VAR]: "   " }, homeDir: HOME })).toBe(
      path.join(HOME, ".gitpagedocs"),
    );
  });
});
