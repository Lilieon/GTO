/**
 * Simple in-memory mock for Deno.Kv
 * Implements: set, get, delete
 * Other methods throw "Not implemented" errors
 */
export class MockDenoKv implements Deno.Kv {
  private store: Map<string, { value: unknown; versionstamp: string }>;

  constructor() {
    this.store = new Map();
  }

  /**
   * Set a key-value pair in the mock KV store
   */
  async set(
    key: Deno.KvKey,
    value: unknown,
    _options?: { expireIn?: number },
  ): Promise<Deno.KvCommitResult> {
    const keyString = JSON.stringify(key);
    const versionstamp = crypto.randomUUID(); // Simple versionstamp simulation

    this.store.set(keyString, { value, versionstamp });

    return {
      ok: true,
      versionstamp,
    };
  }

  /**
   * Get a value by key from the mock KV store
   */
  async get<T = unknown>(key: Deno.KvKey): Promise<Deno.KvEntryMaybe<T>> {
    const keyString = JSON.stringify(key);
    const entry = this.store.get(keyString);

    if (entry) {
      return {
        key,
        value: entry.value as T,
        versionstamp: entry.versionstamp,
      };
    }

    return {
      key,
      value: null,
      versionstamp: null,
    };
  }

  /**
   * Delete a key from the mock KV store
   */
  async delete(key: Deno.KvKey): Promise<void> {
    const keyString = JSON.stringify(key);
    this.store.delete(keyString);
  }

  // Methods not implemented - throw errors
  getMany<T extends readonly unknown[]>(
      keys: readonly [...{ [K in keyof T]: Deno.KvKey }],
      options?: { consistency?: Deno.KvConsistencyLevel },
    ): Promise<{ [K in keyof T]: Deno.KvEntryMaybe<T[K]> }> {
    throw new Error("Not implemented");
  }

  list<T = unknown>(
      selector: Deno.KvListSelector,
      options?: Deno.KvListOptions,
    ): Deno.KvListIterator<T> {
    throw new Error("Not implemented");
  }

  atomic(): Deno.AtomicOperation {
    throw new Error("Not implemented");
  }

  close(): void {
    throw new Error("Not implemented");
  }

  watch<T extends readonly unknown[]>(
      keys: readonly [...{ [K in keyof T]: Deno.KvKey }],
      options?: { raw?: boolean },
    ): ReadableStream<{ [K in keyof T]: Deno.KvEntryMaybe<T[K]> }> {
    throw new Error("Not implemented");
  }

  listenQueue(
    _handler: (message: unknown) => void | Promise<void>,
  ): Promise<void> {
    throw new Error("Not implemented");
  }

  enqueue(_value: unknown, _options?: { delay?: number }): Promise<Deno.KvCommitResult> {
    throw new Error("Not implemented");
  }

  commitVersionstamp(): symbol {
    throw new Error("Not implemented");
  }

  [Symbol.dispose](): void {
    throw new Error("Not implemented");
  }

  // Helper method for testing
  _clear(): void {
    this.store.clear();
  }

  // Helper method for testing
  _has(key: string[]): boolean {
    const keyStr = JSON.stringify(key);
    return this.store.has(keyStr);
  }
}