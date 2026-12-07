import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { parse } from "yaml";

const readWorkflow = (name) =>
  parse(readFileSync(new URL(`../../.github/workflows/${name}.yml`, import.meta.url), "utf8"));
const ci = readWorkflow("minidesk-ci");
const deployment = readWorkflow("deploy");
const context = (event, repository = "owner/repo", ref = "refs/heads/main") => ({
  event_name: event,
  repository: "owner/repo",
  ref,
  event: { pull_request: { head: { repo: { full_name: repository } } } },
});
const runs = (job, github) => Boolean(runInNewContext(job.if, { github }, { timeout: 100 }));

void test("deployment uses the current workflow run without the old main listener", () => {
  assert.equal(existsSync(new URL("../../.github/workflows/ci.yml", import.meta.url)), false);
  assert.notEqual(ci.name, "Check and package");
  assert.ok(deployment.on.workflow_call);
  assert.equal(deployment.on.workflow_run, undefined);
  for (const name of ["preview", "production"]) {
    assert.deepEqual(ci.jobs[name].needs, ["checks", "browser-tests", "visual-tests"]);
    assert.equal(ci.jobs[name].uses, "./.github/workflows/deploy.yml");
  }
});

void test("Preview and production event gates cannot cross environments", () => {
  const cases = [
    [context("pull_request"), true, false],
    [context("pull_request", "fork/repo"), false, false],
    [context("push"), false, true],
    [context("push", "owner/repo", "refs/heads/feature"), false, false],
    [context("workflow_dispatch"), false, false],
  ];
  for (const [github, preview, production] of cases) {
    assert.equal(runs(ci.jobs.preview, github), preview);
    assert.equal(runs(ci.jobs.production, github), production);
  }
});

void test("Preview receives only Preview deployment credentials", () => {
  assert.deepEqual(ci.jobs.preview.secrets, {
    VERCEL_TOKEN: "${{ secrets.VERCEL_PREVIEW_TOKEN }}",
    VERCEL_ORG_ID: "${{ secrets.VERCEL_ORG_ID }}",
    VERCEL_PROJECT_ID: "${{ secrets.VERCEL_PREVIEW_PROJECT_ID }}",
    VERCEL_PREVIEW_AUTOMATION_BYPASS_SECRET:
      "${{ secrets.VERCEL_PREVIEW_AUTOMATION_BYPASS_SECRET }}",
  });
  assert.deepEqual(ci.jobs.production.secrets, {
    VERCEL_TOKEN: "${{ secrets.VERCEL_TOKEN }}",
    VERCEL_ORG_ID: "${{ secrets.VERCEL_ORG_ID }}",
    VERCEL_PROJECT_ID: "${{ secrets.VERCEL_PROJECT_ID }}",
  });
});

void test("all deployment jobs use the build commit and artifacts from this run", () => {
  for (const job of Object.values(deployment.jobs)) {
    const checkout = job.steps.find((step) => step.uses?.startsWith("actions/checkout@"));
    assert.equal(checkout.with.ref, "${{ github.sha }}");
    assert.equal(checkout.with["persist-credentials"], false);
    const artifacts = job.steps.filter((step) =>
      step.uses?.startsWith("actions/download-artifact@"),
    );
    for (const artifact of artifacts) assert.equal(artifact.with["run-id"], undefined);
  }
  assert.equal(deployment.env.RUN_BUILD_SHA, "${{ github.sha }}");
});

void test("smoke remains enabled for both environments and cannot block size measurement", () => {
  assert.equal(deployment.jobs.smoke.needs, "deploy");
  assert.equal(deployment.jobs.smoke.if, "needs.deploy.outputs.deployment_url != ''");
  assert.equal(deployment.jobs.smoke.permissions.contents, "read");
  assert.ok(
    deployment.jobs.smoke.steps.some(
      (step) => step.run === "node .github/scripts/deployment-smoke.mjs",
    ),
  );
  assert.equal(deployment.jobs.bundle_size.needs, undefined);
  assert.equal(deployment.jobs.lighthouse.needs, "deploy");
});

void test("bundle budgets use this build's config and Lighthouse retains its own policy", () => {
  const bundle = deployment.jobs.bundle_size.steps;
  const lighthouse = deployment.jobs.lighthouse_report.steps;
  assert.equal(
    bundle.some((step) => step.run?.includes("bundle-size.json?ref=main")),
    false,
  );
  assert.ok(lighthouse.some((step) => step.run?.includes("lighthouse-thresholds.json?ref=main")));
  assert.equal(
    bundle.find((step) => step.id === "bundle_size").env.TRUSTED_BUNDLE_LIMITS,
    undefined,
  );
  assert.equal(
    lighthouse.find((step) => step.id === "lighthouse_scores").env.TRUSTED_LIGHTHOUSE_THRESHOLDS,
    "${{ runner.temp }}/lighthouse-policy.json",
  );
});
