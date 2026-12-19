export type ConfigRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is ConfigRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A check that a written value is one of `names`, every one of which has to be listed. */
export function oneOf<T extends string>(names: Record<T, true>): (value: unknown) => value is T {
  return (value): value is T => typeof value === "string" && Object.hasOwn(names, value);
}

/** Reads the values of one configuration and collects what is wrong with them. */
export class ConfigValueReader {
  readonly issues: string[] = [];

  /** Text under `key`, trimmed; undefined when it is absent or empty. Anything else is a problem. */
  text(record: ConfigRecord, key: string, name = key): string | undefined {
    const value = record[key];
    if (value === undefined) return undefined;
    if (typeof value === "string") return value.trim() || undefined;
    this.issues.push(`"${name}" must be text`);
    return undefined;
  }

  /** The texts under `keys` that are present, each named `<name>.<key>` in a problem. */
  texts<K extends string>(record: ConfigRecord, keys: readonly K[], name?: string): Partial<Record<K, string>> {
    const found: Partial<Record<K, string>> = {};
    for (const key of keys) {
      const text = this.text(record, key, name ? `${name}.${key}` : key);
      if (text) found[key] = text;
    }
    return found;
  }

  /** A whole number from `min` to `max` under `key`; undefined when it is absent or wrong, and a wrong one is a problem. */
  count(record: ConfigRecord, key: string, max: number, options: { name?: string; min?: number } = {}): number | undefined {
    const { name = key, min = 1 } = options;
    const value = record[key];
    if (value === undefined) return undefined;
    if (Number.isSafeInteger(value) && (value as number) >= min && (value as number) <= max) return value as number;
    this.issues.push(`"${name}" must be a whole number from ${min} to ${max}`);
    return undefined;
  }

  /** A number from `min` to `max` under `key`; `fallback` when it is absent or wrong, and a wrong one is a problem. */
  number(record: ConfigRecord, key: string, range: { min: number; max: number }, fallback: number, name = key): number {
    const value = record[key];
    if (value === undefined) return fallback;
    if (typeof value === "number" && value >= range.min && value <= range.max) return value;
    this.issues.push(`"${name}" must be a number from ${range.min} to ${range.max}`);
    return fallback;
  }

  /** `true` or `false` under `key`; `fallback` when it is absent or wrong, and a wrong one is a problem. */
  flag(record: ConfigRecord, key: string, fallback: boolean, name = key): boolean {
    const value = record[key];
    if (value === undefined) return fallback;
    if (typeof value === "boolean") return value;
    this.issues.push(`"${name}" must be true or false`);
    return fallback;
  }

  /** One of `options` under `key`; `fallback` when it is absent or wrong, and a wrong one is a problem. */
  choice<T extends string>(record: ConfigRecord, key: string, options: readonly T[], fallback: T, name = key): T {
    const value = record[key];
    if (value === undefined) return fallback;
    if (options.includes(value as T)) return value as T;
    this.issues.push(`"${name}" must be one of ${options.join(", ")}`);
    return fallback;
  }

  /** `value` as an object; undefined, with a problem, when it is anything else. */
  object(value: unknown, name: string): ConfigRecord | undefined {
    if (isRecord(value)) return value;
    this.issues.push(`"${name}" must be an object`);
    return undefined;
  }

  /** The first `max` entries of the list under `key`; empty when it is absent, and a problem when it is not a list. */
  list(record: ConfigRecord, key: string, max: number, name = key): unknown[] {
    const value = record[key];
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
      this.issues.push(`"${name}" must be a list`);
      return [];
    }
    if (value.length > max) this.issues.push(`"${name}" keeps its first ${max} entries`);
    return value.slice(0, max);
  }
}
