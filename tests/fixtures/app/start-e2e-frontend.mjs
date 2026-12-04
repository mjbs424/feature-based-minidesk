import { execFileSync, spawn } from "node:child_process";
import { resolve } from "node:path";

const vp = resolve("node_modules/vite-plus/bin/vp");
const env = { ...process.env, CI: "1", VITE_API_BASE_URL: "/api/minidesk/v1" };
execFileSync(process.execPath, [vp, "build"], { env, stdio: "inherit" });
const preview = spawn(
  process.execPath,
  [
    vp,
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    process.env.MINIDESK_E2E_FRONTEND_PORT ?? "4173",
    "--strictPort",
  ],
  { env, stdio: "inherit" },
);
preview.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => preview.kill(signal));
}
