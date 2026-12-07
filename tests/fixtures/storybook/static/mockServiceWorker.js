/* eslint-disable */
/* tslint:disable */

/**
 * Mock Service Worker.
 * @see https://github.com/mswjs/msw
 * - Please do NOT modify this file.
 */

const PACKAGE_VERSION = '3.0.8'
const INTEGRITY_CHECKSUM = '0bd5af64c8dc112df5e0c5e9c8a2b15a'
const IS_MOCKED_RESPONSE = Symbol('isMockedResponse')
// Cache Storage is shared by the whole origin. Scope the cache name
// to this registration so multiple workers do not overwrite each other.
const ACTIVE_CLIENTS_CACHE_NAME = `msw:active-clients:${self.registration.scope}`
const ACTIVE_CLIENTS_CACHE_KEY = '/__msw__/active-clients'

const activeClientIds = new Set()
// Reconcile messages received while reading the persisted set is unavailable.
const pendingClientChanges = new Map()
/**
 * @type {Map<string, Set<Promise<Response>>>}
 */
const pendingRequests = new Map()

/**
 * The browser may terminate this worker at any point (idle timeout,
 * hidden page throttling, event timeout) and evaluate it again on the
 * next event, losing all in-memory state. Restore the active client IDs
 * from the storage so the worker keeps handling requests after that.
 */
let hasRestoredActiveClientIds = false
let isStoredActiveClientIdsOutdated = false
let activeClientIdsStorePromise = Promise.resolve()
let clientLifecyclePromise = Promise.resolve()
let workerActivationPromise = Promise.resolve()
let activeClientIdsRestorePromise

function ensureActiveClientIdsRestored() {
  if (hasRestoredActiveClientIds) return Promise.resolve()
  if (activeClientIdsRestorePromise) return activeClientIdsRestorePromise

  activeClientIdsRestorePromise = restoreActiveClientIds()
    .then(async () => {
      const needsStore = pendingClientChanges.size > 0 || isStoredActiveClientIdsOutdated
      for (const [clientId, isActive] of pendingClientChanges) {
        if (isActive) activeClientIds.add(clientId)
        else activeClientIds.delete(clientId)
      }
      pendingClientChanges.clear()
      hasRestoredActiveClientIds = true
      if (needsStore) await storeActiveClientIds()
    })
    .catch((error) => {
      console.error('[MSW] Failed to restore the active clients:', error)
    })
    .finally(() => {
      activeClientIdsRestorePromise = undefined
    })
  return activeClientIdsRestorePromise
}

ensureActiveClientIdsRestored()

addEventListener('install', function (event) {
  if (!self.registration.active) {
    self.skipWaiting()
    return
  }

  // Open previews still speak to the current worker; do not take them over.
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        if (clients.length === 0) return self.skipWaiting()
      })
      .catch((error) => {
        console.error('[MSW] Failed to check open clients before replacement:', error)
      }),
  )
})

addEventListener('activate', function (event) {
  workerActivationPromise = self.clients.claim()
  event.waitUntil(workerActivationPromise)
})

addEventListener('message', function (event) {
  const clientId = Reflect.get(event.source || {}, 'id')
  if (!clientId || !self.clients) return

  const lifecycleMessage = event.data === 'CLIENT_CLOSE' || event.data === 'MOCK_ACTIVATE'
  const previousLifecycle = clientLifecyclePromise
  if (event.data === 'CLIENT_CLOSE') {
    const lifecycleTask = deactivateClient(clientId, previousLifecycle)
    clientLifecyclePromise = lifecycleTask.catch(() => {})
    event.waitUntil(lifecycleTask.then(() => finishClosingClient(clientId)))
    return
  }

  const task = processClientMessage(event.data, clientId, lifecycleMessage && previousLifecycle)
  if (lifecycleMessage) clientLifecyclePromise = task.catch(() => {})
  event.waitUntil(task)
})

async function processClientMessage(message, clientId, previousLifecycle) {
  if (previousLifecycle) await previousLifecycle
  // Never mutate the active clients before they are restored.
  await ensureActiveClientIdsRestored()

  // A closing page may already be gone; only other messages need a live client.
  const client = await self.clients.get(clientId)
  if (!client) return

  switch (message) {
    case 'KEEPALIVE_REQUEST':
      if (isStoredActiveClientIdsOutdated) await storeActiveClientIds()
      notifyClient(client, { type: 'KEEPALIVE_RESPONSE' })
      break
    case 'INTEGRITY_CHECK_REQUEST':
      notifyClient(client, {
        type: 'INTEGRITY_CHECK_RESPONSE',
        payload: { packageVersion: PACKAGE_VERSION, checksum: INTEGRITY_CHECKSUM },
      })
      break
    case 'MOCK_ACTIVATE':
      activeClientIds.add(clientId)
      if (!hasRestoredActiveClientIds) pendingClientChanges.set(clientId, true)
      await storeActiveClientIds()
      notifyClient(client, {
        type: 'MOCKING_ENABLED',
        payload: { client: { id: client.id, frameType: client.frameType } },
      })
      break
  }
}

async function deactivateClient(clientId, previousLifecycle) {
  await previousLifecycle
  await ensureActiveClientIdsRestored()
  await workerActivationPromise
  activeClientIds.delete(clientId)
  if (!hasRestoredActiveClientIds) pendingClientChanges.set(clientId, false)
  await storeActiveClientIds()
}

async function finishClosingClient(clientId) {
  // A loading story can intentionally leave a request unresolved. The client
  // is gone, so its requests must not delay a new client's activation.
  pendingRequests.delete(clientId)

  await clientLifecyclePromise
  const allClients = await self.clients.matchAll({ type: 'window' })
  if (
    hasRestoredActiveClientIds &&
    activeClientIds.size === 0 &&
    allClients.every((client) => client.id === clientId)
  ) {
    await clearStoredActiveClientIds()
    await self.registration.unregister()
  }

  const client = await self.clients.get(clientId)
  if (client != null) notifyClient(client, { type: 'CLIENT_CLOSED' })
}

addEventListener('fetch', function (event) {
  // Opening the DevTools triggers the "only-if-cached" request
  // that cannot be handled by the worker. Bypass such requests.
  if (
    event.request.cache === 'only-if-cached' &&
    event.request.mode !== 'same-origin'
  ) {
    return
  }

  // This request may be the one waking the worker up after the browser
  // has terminated it. Wait for the active clients to be restored
  // before deciding whether to handle the request.
  if (!hasRestoredActiveClientIds) {
    event.respondWith(
      ensureActiveClientIdsRestored().then(() => {
        if (activeClientIds.size === 0) {
          return fetch(event.request)
        }

        return handleRequest(event)
      }),
    )
    return
  }

  // Bypass all requests when there are no active clients.
  // Prevents the self-unregistered worked from handling requests
  // after it's been terminated (still remains active until the next reload).
  if (activeClientIds.size === 0) {
    return
  }

  event.respondWith(handleRequest(event))
})

/**
 * Populate the active client IDs from the storage,
 * ignoring the clients that no longer exist.
 */
async function restoreActiveClientIds() {
  const storedClientIds = await readStoredActiveClientIds()

  if (storedClientIds.length === 0) {
    return
  }

  const windowClients = await self.clients.matchAll({
    type: 'window',
    // A replacement worker may read this cache before it controls open previews.
    includeUncontrolled: true,
  })
  const windowClientIds = new Set(windowClients.map((client) => client.id))

  for (const clientId of storedClientIds) {
    if (windowClientIds.has(clientId)) {
      activeClientIds.add(clientId)
    }
  }
}

/**
 * @returns {Promise<Array<string>>}
 */
async function readStoredActiveClientIds() {
  const cache = await caches.open(ACTIVE_CLIENTS_CACHE_NAME)
  const response = await cache.match(ACTIVE_CLIENTS_CACHE_KEY)

  if (!response) {
    return []
  }

  return response.json()
}

/**
 * Storing is best-effort: a failure must never prevent the client
 * from being activated or closed, in-memory state is still correct.
 * Stores are serialized so each write persists the latest state
 * and an earlier success cannot clear the flag of a later failure.
 */
function storeActiveClientIds() {
  if (!hasRestoredActiveClientIds) {
    isStoredActiveClientIdsOutdated = true
    return Promise.resolve()
  }
  activeClientIdsStorePromise =
    activeClientIdsStorePromise.then(writeActiveClientIds)
  return activeClientIdsStorePromise
}

async function writeActiveClientIds() {
  try {
    const cache = await caches.open(ACTIVE_CLIENTS_CACHE_NAME)
    await cache.put(
      ACTIVE_CLIENTS_CACHE_KEY,
      new Response(JSON.stringify(Array.from(activeClientIds))),
    )
    isStoredActiveClientIdsOutdated = false
  } catch (error) {
    isStoredActiveClientIdsOutdated = true
    console.error('[MSW] Failed to store the active clients:', error)
  }
}

async function clearStoredActiveClientIds() {
  try {
    await caches.delete(ACTIVE_CLIENTS_CACHE_NAME)
  } catch (error) {
    console.error('[MSW] Failed to clear the stored active clients:', error)
  }
}

/**
 * @param {FetchEvent} event
 */
async function handleRequest(event) {
  const requestId = crypto.randomUUID()
  const client = await resolveMainClient(event)
  const requestCloneForEvents = event.request.clone()
  const responsePromise = getResponse(event, client, requestId)
  if (client != null) trackPendingRequest(client.id, responsePromise)

  let response
  try {
    response = await responsePromise
  } catch (error) {
    notifyRequestError(client, requestId, error)
    throw error
  }

  if (client && activeClientIds.has(client.id)) {
    await notifyRequestResponse(client, requestId, requestCloneForEvents, response)
  }
  return response
}

function trackPendingRequest(clientId, responsePromise) {
  let pending = pendingRequests.get(clientId)
  if (pending == null) {
    pending = new Set()
    pendingRequests.set(clientId, pending)
  }
  pending.add(responsePromise)
  responsePromise
    .finally(() => pending.delete(responsePromise))
    .catch(() => {})
}

function notifyRequestError(client, requestId, error) {
  if (!client || !activeClientIds.has(client.id)) return
  notifyClient(client, {
    type: 'REQUEST_ERROR',
    payload: {
      request: { id: requestId },
      error: serializeError(error),
    },
  })
}

async function notifyRequestResponse(client, requestId, request, response) {
  const serializedRequest = await serializeRequest(request)
  // Do not clone event streams: an unconsumed clone buffers the stream and
  // prevents cancellation from reaching its source.
  const isEventStreamResponse = response.headers
    .get('content-type')
    ?.toLowerCase()
    .startsWith('text/event-stream')
  const responseClone = isEventStreamResponse ? null : response.clone()

  notifyClient(
    client,
    {
      type: 'RESPONSE',
      payload: {
        isMockedResponse: IS_MOCKED_RESPONSE in response,
        request: { id: requestId, ...serializedRequest },
        response: {
          type: response.type,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: responseClone ? responseClone.body : null,
        },
      },
    },
    responseClone && responseClone.body
      ? [serializedRequest.body, responseClone.body]
      : [],
  )
}

/**
 * Resolve the main client for the given event.
 * Client that issues a request doesn't necessarily equal the client
 * that registered the worker. It's with the latter the worker should
 * communicate with during the response resolving phase.
 * @param {FetchEvent} event
 * @returns {Promise<Client | undefined>}
 */
async function resolveMainClient(event) {
  const client = await self.clients.get(event.clientId)

  if (activeClientIds.has(event.clientId)) {
    return client
  }

  if (client?.frameType === 'top-level') {
    return client
  }

  const allClients = await self.clients.matchAll({
    type: 'window',
  })

  return allClients
    .filter((client) => {
      // Get only those clients that are currently visible.
      return client.visibilityState === 'visible'
    })
    .find((client) => {
      // Find the client ID that's recorded in the
      // set of clients that have registered the worker.
      return activeClientIds.has(client.id)
    })
}

/**
 * @param {FetchEvent} event
 * @param {Client | undefined} client
 * @param {string} requestId
 * @returns {Promise<Response>}
 */
async function getResponse(event, client, requestId) {
  // Clone the request because it might've been already used
  // (i.e. its body has been read and sent to the client).
  const requestClone = event.request.clone()

  /**
   * @param {{ request?: { headers?: Array<[string, string]> } }} [data]
   */
  function passthrough(data) {
    const headers = new Headers()
    const requestHeaders = data?.request?.headers

    if (Array.isArray(requestHeaders)) {
      // Apply the request headers provided by the client.
      // Those reflect any modifications made in the request handlers.
      // Use ".append()" to support multiple headers with the same name.
      for (const [name, value] of requestHeaders) {
        headers.append(name, value)
      }
    } else {
      for (const [name, value] of requestClone.headers) {
        headers.append(name, value)
      }
    }

    // Remove the "accept" header value that marked this request as passthrough.
    // This prevents request alteration and also keeps it compliant with the
    // user-defined CORS policies.
    const acceptHeader = headers.get('accept')
    if (acceptHeader) {
      const values = acceptHeader.split(',').map((value) => value.trim())
      const filteredValues = values.filter(
        (value) => value !== 'msw/passthrough',
      )

      if (filteredValues.length > 0) {
        headers.set('accept', filteredValues.join(', '))
      } else {
        headers.delete('accept')
      }
    }

    return fetch(requestClone, { headers })
  }

  // Bypass mocking when the client is not active.
  if (!client) {
    return passthrough()
  }

  // Bypass initial page load requests (i.e. static assets).
  // The absence of the immediate/parent client in the map of the active clients
  // means that MSW hasn't dispatched the "MOCK_ACTIVATE" event yet
  // and is not ready to handle requests.
  if (!activeClientIds.has(client.id)) {
    return passthrough()
  }

  // Notify the client that a request has been intercepted.
  const serializedRequest = await serializeRequest(event.request)
  const clientMessage = await sendToClient(
    client,
    {
      type: 'REQUEST',
      payload: {
        id: requestId,
        ...serializedRequest,
      },
    },
    [serializedRequest.body],
  )

  switch (clientMessage.type) {
    case 'MOCK_RESPONSE': {
      return respondWithMock(clientMessage.data, event)
    }

    case 'PASSTHROUGH': {
      return passthrough(clientMessage.data)
    }
  }

  return passthrough()
}

/**
 * @param {unknown} error
 * @returns {{ name: string, message: string }}
 */
function serializeError(error) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
    }
  }

  return {
    name: 'Error',
    message: String(error),
  }
}

/**
 * @param {Client} client
 * @param {any} message
 * @param {Array<Transferable>} transferrables
 * @returns {Promise<any>}
 */
function sendToClient(client, message, transferrables = []) {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel()

    channel.port1.onmessage = (event) => {
      if (event.data && event.data.error) {
        return reject(event.data.error)
      }

      resolve(event.data)
    }

    client.postMessage(message, [
      channel.port2,
      ...transferrables.filter(Boolean),
    ])
  })
}

/**
 * Post a one-way message to the client.
 * Unlike `sendToClient`, this does not open a MessageChannel or wait
 * for a reply. The client never acknowledges these messages, so awaiting
 * them keeps the extended event pending until the browser terminates
 * the worker on its event timeout (5 minutes in Chromium), wiping its state.
 * @param {Client} client
 * @param {any} message
 * @param {Array<Transferable>} transferrables
 */
function notifyClient(client, message, transferrables = []) {
  try {
    client.postMessage(message, transferrables.filter(Boolean))
  } catch (error) {
    // A one-way message must never fail its caller (e.g. a transferable
    // that has already been detached must not reject a resolved request).
    console.error('[MSW] Failed to notify the client:', error)
  }
}

/**
 * @param {Response} response
 * @param {FetchEvent} event
 * @returns {Promise<Response>}
 */
async function respondWithMock(response, event) {
  // Setting response status code to 0 is a no-op.
  // However, when responding with a "Response.error()", the produced Response
  // instance will have status code set to 0. Since it's not possible to create
  // a Response instance with status code 0, handle that use-case separately.
  if (response.status === 0) {
    return Response.error()
  }

  let body = response.body

  // Buffer the streamed mocked response body for navigation requests.
  // The stream is transferred from the client that is being navigated
  // away from. Once the navigation commits, that client gets destroyed
  // and the stream will never complete, resulting in an empty document.
  // Buffering here keeps "event.respondWith()" pending (the navigation
  // cannot commit) until the entire body arrives from the client.
  if (event.request.mode === 'navigate' && body instanceof ReadableStream) {
    body = await new Response(body).arrayBuffer()
  }

  const mockedResponse = new Response(body, response)

  Reflect.defineProperty(mockedResponse, IS_MOCKED_RESPONSE, {
    value: true,
    enumerable: true,
  })

  return mockedResponse
}

/**
 * @param {Request} request
 */
async function serializeRequest(request) {
  return {
    url: request.url,
    mode: request.mode,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    cache: request.cache,
    credentials: request.credentials,
    destination: request.destination,
    integrity: request.integrity,
    redirect: request.redirect,
    referrer: request.referrer,
    referrerPolicy: request.referrerPolicy,
    body: await request.arrayBuffer(),
    keepalive: request.keepalive,
  }
}
