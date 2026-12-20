/** The oldest Node.js this package runs on, as its manifest says it. */
export declare function minimumNodeVersion(): string;
/** Whether a version of Node.js is older than another one. */
export declare function isOlderThan(version: string, minimum: string): boolean;
