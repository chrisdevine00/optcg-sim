/**
 * What a Durable Object saves, over the synchronous key-value storage: one typed value per key. Being
 * synchronous, a message is handled without a pause, and what it changes goes in before what it says.
 */
export class KvStore<S extends object> {
  constructor(protected readonly storage: DurableObjectStorage) {}

  read<K extends keyof S & string>(key: K): S[K] | undefined {
    return this.storage.kv.get<S[K]>(key);
  }

  /** Every change together, or none. */
  write(values: Partial<S>, remove: readonly (keyof S & string)[] = []): void {
    this.storage.transactionSync(() => {
      for (const [key, value] of Object.entries(values)) this.storage.kv.put(key, value);
      for (const key of remove) this.storage.kv.delete(key);
    });
  }

  /** Delete everything, the alarm too: nothing is left to do or say. */
  clear(): void {
    // Not awaited: storage does it now, and nothing is sent until it is safe.
    void this.storage.deleteAlarm();
    void this.storage.deleteAll();
  }
}
