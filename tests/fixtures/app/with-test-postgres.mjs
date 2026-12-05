import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createServer } from "node:net";
import { resolve } from "node:path";
import EmbeddedPostgres from "embedded-postgres";

async function availablePort() {
  const server = createServer();
  await new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(0, "127.0.0.1", done);
  });
  const port = server.address().port;
  await new Promise((done) => server.close(done));
  return port;
}

const usedPorts = new Set();
async function uniquePort() {
  let port;
  do {
    port = await availablePort();
  } while (usedPorts.has(port));
  usedPorts.add(port);
  return port;
}

const databasePort = await uniquePort();
const apiPort = await uniquePort();
const frontendPort = await uniquePort();
const directory = resolve(".local-tools", `e2e-postgres-${process.pid}`);
await mkdir(resolve(".local-tools"), { recursive: true });
const database = new EmbeddedPostgres({
  databaseDir: directory,
  user: "postgres",
  password: "minidesk-test",
  port: databasePort,
  persistent: false,
  autoRehydrateSymlinks: true,
});

let child;
let stopped = false;
let requestedSignal;
async function stop() {
  if (stopped) return;
  stopped = true;
  if (child && child.exitCode === null) child.kill();
  await database.stop();
}

try {
  await database.initialise();
  await database.start();
  await database.createDatabase("minidesk_test");
  const databaseUrl = `postgres://postgres:minidesk-test@127.0.0.1:${databasePort}/minidesk_test`;
  console.log(`Disposable MiniDesk PostgreSQL is ready on 127.0.0.1:${databasePort}`);
  child = spawn(
    process.execPath,
    [resolve("node_modules/playwright/cli.js"), ...process.argv.slice(2)],
    {
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        MINIDESK_API_PORT: String(apiPort),
        MINIDESK_E2E_FRONTEND_PORT: String(frontendPort),
      },
      stdio: "inherit",
    },
  );
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      requestedSignal = signal;
      if (child && child.exitCode === null) child.kill(signal);
    });
  }
  const exitCode = await new Promise((done) => {
    child.on("exit", (code) => done(code ?? 1));
    child.on("error", () => done(1));
  });
  await stop();
  process.exitCode = requestedSignal ? (requestedSignal === "SIGINT" ? 130 : 143) : exitCode;
} catch (error) {
  console.error(error);
  try {
    await stop();
  } catch (stopError) {
    console.error(stopError);
  }
  process.exitCode = 1;
}
