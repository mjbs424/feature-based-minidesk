import assert from "node:assert/strict";
import test from "node:test";
import {
  isUntrustedFunctionPreview,
  validateDeployArtifact,
} from "../../.github/scripts/deploy-artifact.mjs";

const sha = "a".repeat(40);
const mergeSha = "b".repeat(40);
const run = {
  event: "pull_request",
  headSha: sha,
  buildSha: mergeSha,
  prNumber: "48",
  repository: "owner/repo",
  headRepository: "owner/repo",
};
const artifact = { event: "pull_request", pr: 48, sha, runSha: mergeSha };

void test("fork Function output cannot deploy to the shared Preview project", () => {
  assert.equal(
    isUntrustedFunctionPreview("minidesk", "pull_request", "other/repo", run.repository),
    true,
  );
  assert.equal(
    isUntrustedFunctionPreview("minidesk", "pull_request", undefined, run.repository),
    true,
  );
  assert.equal(
    isUntrustedFunctionPreview("minidesk", "pull_request", run.repository, run.repository),
    false,
  );
  assert.equal(
    isUntrustedFunctionPreview("static", "pull_request", "other/repo", run.repository),
    false,
  );
  assert.equal(
    isUntrustedFunctionPreview("minidesk", "push", run.repository, run.repository),
    false,
  );
});

void test("deploy requires the exact PR head, build commit and PR number", () => {
  assert.equal(validateDeployArtifact(artifact, run), 48);
  for (const changed of [
    { ...artifact, sha: mergeSha },
    { ...artifact, runSha: sha },
    { ...artifact, runSha: undefined },
  ])
    assert.throws(() => validateDeployArtifact(changed, run), /successful workflow run/);
  assert.throws(
    () => validateDeployArtifact(artifact, { ...run, buildSha: undefined }),
    /successful workflow run/,
  );
  assert.throws(
    () => validateDeployArtifact({ ...artifact, pr: 47 }, run),
    /trusted pull request number/,
  );
  assert.throws(
    () => validateDeployArtifact(artifact, { ...run, prNumber: "" }),
    /trusted pull request number/,
  );
});

void test("production artifact must match the main push, build and repository", () => {
  const push = { ...run, event: "push", buildSha: sha, prNumber: "" };
  const output = { event: "push", pr: null, sha, runSha: sha };
  assert.equal(validateDeployArtifact(output, push), null);
  assert.throws(() => validateDeployArtifact({ ...output, pr: 48 }, push), /production artifact/);
  assert.throws(
    () => validateDeployArtifact(output, { ...push, headRepository: "other/repo" }),
    /production artifact/,
  );
  assert.throws(
    () => validateDeployArtifact({ ...output, runSha: mergeSha }, push),
    /successful workflow run/,
  );
});
