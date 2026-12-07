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

void test("replacement waits while a preview is open, but idle and initial installs activate", async () => {
  for (const [hasActiveWorker, openClients, shouldSkip] of [
    [true, [{ id: "preview" }], false],
    [true, [], true],
    [false, [{ id: "preview" }], true],
  ]) {
    const listeners = new Map();
    let skipped = false;
    const context = createContext({
      self: {
        registration: { scope: "https://example.test/", active: hasActiveWorker },
        clients: { matchAll: async () => openClients },
        skipWaiting: async () => {
          skipped = true;
        },
      },
      caches: { open: async () => ({ match: async () => undefined }) },
      addEventListener: (name, listener) => listeners.set(name, listener),
      console: { error() {} },
    });
    runInContext(workerSource, context);
    /** @type {Promise<void> | undefined} */
    let installTask;
    listeners.get("install")({ waitUntil: (task) => (installTask = task) });
    await installTask;
    assert.equal(skipped, shouldSkip);
  }
});

void test("failed restoration preserves stored clients and applies later lifecycle changes", async () => {
  const listeners = new Map();
  const clients = ["A", "B"].map((id) => ({ id, postMessage() {} }));
  let cacheOpens = 0;
  let stored = ["A"];
  const context = createContext({
    self: {
      registration: { scope: "https://example.test/", unregister: async () => {} },
      clients: {
        get: async (id) => clients.find((client) => client.id === id),
        matchAll: async () => clients,
      },
    },
    caches: {
      open: async () => {
        if (++cacheOpens <= 3) throw new Error("Cache Storage unavailable");
        return {
          match: async () => Response.json(stored),
          put: async (_key, response) => {
            stored = await response.json();
          },
        };
      },
    },
    addEventListener: (name, listener) => listeners.set(name, listener),
    console: { error() {} },
    Response,
  });
  runInContext(workerSource, context);
  await new Promise(setImmediate);

  async function send(clientId, data) {
    /** @type {Promise<void>} */
    let task;
    listeners.get("message")({
      source: { id: clientId },
      data,
      waitUntil: (value) => (task = value),
    });
    await task;
  }

  await send("B", "MOCK_ACTIVATE");
  assert.deepEqual(stored, ["A"]);
  await send("A", "CLIENT_CLOSE");
  assert.deepEqual(stored, ["A"]);
  await send("B", "KEEPALIVE_REQUEST");
  assert.deepEqual(stored, ["B"]);
  assert.equal(runInContext("activeClientIds.has('A')", context), false);
  assert.equal(runInContext("activeClientIds.has('B')", context), true);
});
