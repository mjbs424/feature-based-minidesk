import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";

const workerSource = readFileSync(
  new URL("../fixtures/storybook/static/mockServiceWorker.js", import.meta.url),
  "utf8",
);

void test("worker retries failed client restoration on keepalive", async () => {
  const listeners = new Map();
  const messages = [];
  let cacheReads = 0;
  const client = {
    id: "preview",
    postMessage: (message) => messages.push(message),
  };
  const context = createContext({
    self: {
      registration: { scope: "https://example.test/" },
      clients: {
        get: async (id) => (id === client.id ? client : undefined),
        matchAll: async () => [client],
      },
    },
    caches: {
      open: async () => {
        cacheReads++;
        if (cacheReads <= 2) throw new Error("Cache Storage unavailable");
        return { match: async () => Response.json([client.id]) };
      },
    },
    addEventListener: (name, listener) => listeners.set(name, listener),
    console: { error() {} },
    fetch: async () => new Response("network"),
    Response,
  });
  runInContext(workerSource, context);
  await new Promise(setImmediate);
  assert.equal(cacheReads, 1);
  assert.equal(runInContext("hasRestoredActiveClientIds", context), false);

  /** @type {Promise<Response>} */
  let fetchResponse;
  listeners.get("fetch")({
    request: { cache: "default", mode: "cors" },
    respondWith: (response) => (fetchResponse = response),
  });
  assert.equal(await (await fetchResponse).text(), "network");
  assert.equal(cacheReads, 2);
  assert.equal(runInContext("hasRestoredActiveClientIds", context), false);

  /** @type {Promise<void>} */
  let keepaliveTask;
  listeners.get("message")({
    source: { id: client.id },
    data: "KEEPALIVE_REQUEST",
    waitUntil: (task) => (keepaliveTask = task),
  });
  await keepaliveTask;
  assert.equal(cacheReads, 3);
  assert.equal(messages.at(-1)?.type, "KEEPALIVE_RESPONSE");
  assert.equal(runInContext("hasRestoredActiveClientIds", context), true);
  assert.equal(runInContext("activeClientIds.has('preview')", context), true);

  listeners.get("message")({
    source: { id: client.id },
    data: "KEEPALIVE_REQUEST",
    waitUntil: (task) => (keepaliveTask = task),
  });
  await keepaliveTask;
  assert.equal(cacheReads, 3);
});
