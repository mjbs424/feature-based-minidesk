import assert from "node:assert/strict";
import { copyFile, mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { measureBundles, stableName } from "../../.github/scripts/bundle-size.mjs";

void test("uses the checked revision's increased limit while rejecting oversized assets", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "bundle-limit-"));
  try {
    await writeFile(path.join(root, "ToDoUpsert-AbCd1234.js"), "fixture");
    const calculate = async () => [{ size: 95_000 }];
    const config = { defaultLimitKB: 20, overrides: {} };
    assert.equal((await measureBundles(root, config, calculate))[0].passed, false);
    config.defaultLimitKB = 100;
    assert.equal((await measureBundles(root, config, calculate))[0].passed, true);
    const overLimit = await measureBundles(root, config, async () => [{ size: 100_001 }]);
    assert.equal(overLimit[0].passed, false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

void test("checks every nested JS/CSS asset independently and supports stable-name exceptions", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "bundle-size-"));
  try {
    await mkdir(path.join(root, "assets"));
    await writeFile(path.join(root, "assets", "main-AbCd1234.js"), "main");
    await writeFile(path.join(root, "assets", "route-XyZ98765.js"), "route");
    await writeFile(path.join(root, "assets", "style-XyZ98765.css"), "style");
    const calculate = async (_plugin, { checks }) =>
      checks.map(({ files }) => ({
        size: path.basename(files[0]).startsWith("route") ? 250_000 : 100_000,
      }));
    const config = { defaultLimitKB: 200, overrides: {} };
    const rows = await measureBundles(root, config, calculate);
    assert.equal(rows.length, 3);
    assert.deepEqual(
      rows.filter((row) => !row.passed).map((row) => row.key),
      ["assets/route.js"],
    );
    config.overrides["assets/route.js"] = 300;
    assert.ok((await measureBundles(root, config, calculate)).every((row) => row.passed));
    config.overrides["assets/old.js"] = 300;
    await assert.rejects(measureBundles(root, config, calculate), /Unused bundle size exception/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

void test("real Size Limit file plugin measures the built file with Brotli", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "bundle-size-"));
  try {
    await writeFile(path.join(root, "entry-AbCd1234.js"), "x".repeat(200_000));
    const rows = await measureBundles(root, { defaultLimitKB: 1, overrides: {} });
    assert.equal(rows.length, 1);
    assert.ok(rows[0].passed);
    assert.equal(stableName(rows[0].name), "entry.js");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

void test("hyphenated asset names keep distinct override keys", () => {
  assert.equal(stableName("assets/user-profile-AbCd1234.js"), "assets/user-profile.js");
  assert.equal(stableName("assets/user-settings-XyZ98765.js"), "assets/user-settings.js");
});

void test("pending status module loads without installing measurement dependencies", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "bundle-module-"));
  try {
    const source = fileURLToPath(new URL("../../.github/scripts/bundle-size.mjs", import.meta.url));
    const isolated = path.join(root, "bundle-size.mjs");
    await copyFile(source, isolated);
    await import(pathToFileURL(isolated).href);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
