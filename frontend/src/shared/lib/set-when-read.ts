/**
 * Gives a record a value that is worked out by the first who reads it, and
 * kept from then on: what nobody reads costs nothing. To everyone else it is
 * a value as the others of the record are.
 */
export function setWhenRead<Value>(record: Record<string, Value>, key: string, work: () => Value): void {
  const keep = (value: Value): void => {
    Object.defineProperty(record, key, { value, configurable: true, enumerable: true, writable: true });
  };
  Object.defineProperty(record, key, {
    configurable: true,
    enumerable: true,
    get: () => {
      const value = work();
      keep(value);
      return value;
    },
    set: keep,
  });
}
