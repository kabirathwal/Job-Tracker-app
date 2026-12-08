import { describe, expect, it } from "vitest";
import { createLatestWriteQueue } from "@/lib/latestWriteQueue";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A fake server that applies each write when it finishes; the first write is slow. */
function fakeServer() {
  const stored = new Map<string, string>();
  const sent: string[] = [];
  let inFlight = 0;
  let maxInFlight = 0;
  const write = async (key: string, value: string) => {
    sent.push(value);
    inFlight += 1;
    maxInFlight = Math.max(maxInFlight, inFlight);
    await sleep(sent.length === 1 ? 40 : 5);
    stored.set(key, value);
    inFlight -= 1;
  };
  return { stored, sent, write, maxInFlight: () => maxInFlight };
}

describe("createLatestWriteQueue", () => {
  it("sends one write at a time per key and ends with the newest value", async () => {
    const server = fakeServer();
    const queue = createLatestWriteQueue(server.write);
    const done = [queue.enqueue("plan", "v1"), queue.enqueue("plan", "v2"), queue.enqueue("plan", "v3")];
    await Promise.all(done);
    expect(server.maxInFlight()).toBe(1);
    expect(server.stored.get("plan")).toBe("v3");
    // v2 was replaced by v3 while v1 was saving, so it was never sent.
    expect(server.sent).toEqual(["v1", "v3"]);
  });

  it("without the queue, the slow first write lands last and wins", async () => {
    // The pre-fix behavior, kept as a reference for what the queue prevents.
    const server = fakeServer();
    await Promise.all([server.write("plan", "v1"), server.write("plan", "v2")]);
    expect(server.stored.get("plan")).toBe("v1");
  });

  it("saves different keys independently", async () => {
    const server = fakeServer();
    const queue = createLatestWriteQueue(server.write);
    await Promise.all([queue.enqueue("a", "a1"), queue.enqueue("b", "b1")]);
    expect(server.stored.get("a")).toBe("a1");
    expect(server.stored.get("b")).toBe("b1");
  });

  it("keeps saving after a failed write", async () => {
    const stored: string[] = [];
    const queue = createLatestWriteQueue(async (_key, value: string) => {
      if (value === "bad") throw new Error("network");
      stored.push(value);
    });
    await queue.enqueue("plan", "bad");
    await queue.enqueue("plan", "good");
    expect(stored).toEqual(["good"]);
  });
});
