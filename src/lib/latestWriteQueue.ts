/**
 * Saves values one at a time per key, always sending the newest one.
 *
 * Each save of a plan's checklist sends the whole sections list. If two saves
 * were in flight at once, the server could apply them out of order and the
 * older list would win. Here a key has at most one save in flight; values
 * queued while it runs are collapsed, so only the newest is sent next.
 */
export function createLatestWriteQueue<T>(write: (key: string, value: T) => Promise<void>) {
  const pending = new Map<string, T>();
  const running = new Set<string>();

  async function drain(key: string) {
    running.add(key);
    try {
      while (pending.has(key)) {
        const value = pending.get(key) as T;
        pending.delete(key);
        try {
          await write(key, value);
        } catch {
          // write() reports its own errors; keep going so later values still save.
        }
      }
    } finally {
      running.delete(key);
    }
  }

  return {
    /** Queue a value for a key. Resolves when this key has nothing left to save. */
    enqueue(key: string, value: T): Promise<void> {
      pending.set(key, value);
      return running.has(key) ? Promise.resolve() : drain(key);
    },
  };
}
