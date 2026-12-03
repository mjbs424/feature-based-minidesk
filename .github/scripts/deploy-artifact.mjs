const shaPattern = /^[a-f0-9]{40}$/;

export function isUntrustedFunctionPreview(outputKind, runEvent, headRepository, repository) {
  return runEvent === "pull_request" && outputKind === "minidesk" && headRepository !== repository;
}

export function validateDeployArtifact(manifest, run) {
  const matchesRun = [
    shaPattern.test(run.headSha ?? ""),
    shaPattern.test(run.buildSha ?? ""),
    manifest.runSha === run.buildSha,
    manifest.event === run.event,
    manifest.sha === run.headSha,
  ];
  if (matchesRun.includes(false))
    throw new Error("Artifact does not match the successful workflow run");

  if (run.event === "pull_request") return validatePullRequest(manifest, run);
  if (run.event === "push") return validateProduction(manifest, run);

  throw new Error("Unsupported event type");
}

function validatePullRequest(manifest, run) {
  const prNumber = Number(run.prNumber);
  if (!Number.isSafeInteger(prNumber) || prNumber < 1 || manifest.pr !== prNumber)
    throw new Error("Artifact does not match the trusted pull request number");
  return prNumber;
}

function validateProduction(manifest, run) {
  if (manifest.pr !== null || run.repository !== run.headRepository)
    throw new Error("Invalid production artifact metadata");
  return null;
}
