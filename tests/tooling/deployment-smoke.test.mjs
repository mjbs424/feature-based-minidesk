import assert from "node:assert/strict";
import test from "node:test";
import {
  smokeDeployment,
  smokeProductionDeployment,
  smokeTarget,
} from "../../.github/scripts/deployment-smoke.mjs";
import { secureBuildOutputConfig } from "../../.github/scripts/build-output-config.mjs";

const url = "https://minidesk-preview.vercel.app/";
const html =
  '<div id="root"></div><script src="/assets/app-123.js"></script><link href="/assets/app-123.css" rel="stylesheet">';
const apiPath = "/api/minidesk/v1/task-categories";
const responses = new Map([
  ["/", [html, "text/html"]],
  ["/unknown-page", [html, "text/html"]],
  ["/favicon.svg", ["<svg></svg>", "image/svg+xml"]],
  [
    "/assets/app-123.js",
    [
      'const chunks = ["assets/routes-123.js", "assets/routes-123.css"]',
      "text/javascript; charset=utf-8",
    ],
  ],
  ["/assets/app-123.css", ["built asset", "text/css; charset=utf-8"]],
  ["/assets/routes-123.js", ["built asset", "text/javascript; charset=utf-8"]],
  ["/assets/routes-123.css", ["built asset", "text/css; charset=utf-8"]],
  [
    apiPath,
    [
      JSON.stringify({
        items: [
          { id: "work", label: "Work", isDefault: true },
          { id: "personal", label: "Personal", isDefault: true },
        ],
      }),
      "Application/JSON; charset=utf-8",
    ],
  ],
]);

function fixtureResponse(target, apiContentType = "Application/JSON; charset=utf-8") {
  const [body, contentType] = responses.get(target.pathname);
  const headers = {
    ...secureBuildOutputConfig.routes[0].headers,
    "content-type": target.pathname === apiPath ? apiContentType : contentType,
  };
  if (target.pathname === apiPath) headers["cache-control"] = "no-store";
  return new Response(body, { headers });
}

void test("uses the public production domain and the exact preview deployment URL", () => {
  assert.equal(
    smokeTarget("push", "https://protected-deployment.vercel.app/"),
    "https://feature-based-minidesk.vercel.app/",
  );
  assert.equal(smokeTarget("pull_request", url), url);
  assert.throws(() => smokeTarget("workflow_dispatch", url), /Unsupported smoke test event/);
});

void test("checks the deployed application and its built assets", async () => {
  const seen = [];
  const request = async (target, options) => {
    seen.push([target.pathname, options.headers["x-vercel-protection-bypass"]]);
    return fixtureResponse(target);
  };
  await smokeDeployment(url, "test-secret", request);
  assert.deepEqual(seen, [
    ["/", "test-secret"],
    ["/assets/app-123.js", "test-secret"],
    ["/assets/app-123.css", "test-secret"],
    ["/assets/routes-123.js", "test-secret"],
    ["/assets/routes-123.css", "test-secret"],
    ["/unknown-page", "test-secret"],
    ["/favicon.svg", "test-secret"],
    ["/api/minidesk/v1/task-categories", "test-secret"],
  ]);
});

void test("rejects an invalid MiniDesk API media type", async () => {
  await assert.rejects(
    smokeDeployment(url, "", (target) => fixtureResponse(target, "application/json-invalid")),
    /MiniDesk API returned unexpected headers/,
  );
});

void test("production smoke waits for the public alias to serve the MiniDesk API", async () => {
  let apiRequests = 0;
  let pauses = 0;
  await smokeProductionDeployment(
    url,
    (target) => {
      if (target.pathname === apiPath && apiRequests++ === 0)
        return new Response(html, {
          headers: { ...secureBuildOutputConfig.routes[0].headers, "content-type": "text/html" },
        });
      return fixtureResponse(target);
    },
    async () => {
      pauses++;
    },
  );
  assert.equal(apiRequests, 2);
  assert.equal(pauses, 1);
});

void test("both deployment events smoke-check categories without requesting demo", async () => {
  for (const event of ["pull_request", "push"]) {
    const seen = [];
    const request = async (target) => {
      seen.push(target.pathname);
      return fixtureResponse(target);
    };
    const target = smokeTarget(event, url);
    if (event === "push") await smokeProductionDeployment(target, request, async () => {});
    else await smokeDeployment(target, "fixture-secret", request);
    assert.ok(seen.includes(apiPath));
    assert.ok(!seen.includes("/api/minidesk/v1/demo"));
  }
});

void test("production smoke still fails when the API never becomes valid", async () => {
  let apiRequests = 0;
  let pauses = 0;
  await assert.rejects(
    smokeProductionDeployment(
      url,
      (target) => {
        if (target.pathname === apiPath) {
          apiRequests++;
          return new Response(html, {
            headers: { ...secureBuildOutputConfig.routes[0].headers, "content-type": "text/html" },
          });
        }
        return fixtureResponse(target);
      },
      async () => {
        pauses++;
      },
    ),
    /Content-Type=text\/html; Cache-Control=missing/,
  );
  assert.equal(apiRequests, 13);
  assert.equal(pauses, 12);
});

void test("checks a static deployment without requesting the MiniDesk API", async () => {
  const seen = [];
  await smokeDeployment(
    url,
    "",
    async (target) => {
      seen.push(target.pathname);
      return fixtureResponse(target);
    },
    "static",
  );
  assert.equal(seen.includes("/api/minidesk/v1/task-categories"), false);
});

void test("deep-link redirects must preserve the requested path", async () => {
  for (const location of ["/unknown-page", "/"]) {
    let deepRequests = 0;
    const request = async (target) => {
      if (target.pathname === "/unknown-page" && deepRequests++ === 0)
        return new Response(null, { status: 302, headers: { location } });
      return fixtureResponse(target);
    };
    if (location === "/") {
      await assert.rejects(
        smokeDeployment(url, "", request),
        /Deployment redirected to a different path/,
      );
      assert.equal(deepRequests, 1);
    } else {
      await smokeDeployment(url, "", request);
      assert.equal(deepRequests, 2);
    }
  }
});

void test("rejects a root redirect to another path", async () => {
  let calls = 0;
  await assert.rejects(
    smokeDeployment(url, "", async (target) => {
      calls++;
      if (target.pathname === "/")
        return new Response(null, { status: 302, headers: { location: "/unknown-page" } });
      return new Response(html, {
        headers: { ...secureBuildOutputConfig.routes[0].headers, "content-type": "text/html" },
      });
    }),
    /Deployment redirected to a different path/,
  );
  assert.equal(calls, 1);
});

void test("rejects a missing dynamically imported route chunk", async () => {
  await assert.rejects(
    smokeDeployment(url, "", async (target) => {
      if (target.pathname === "/") {
        return new Response(html, { headers: { "content-type": "text/html" } });
      }
      if (target.pathname === "/assets/app-123.js") {
        return new Response('import("./controls~index~ToDoUpsert-123.js")', {
          headers: { "content-type": "text/javascript" },
        });
      }
      if (target.pathname === "/assets/controls~index~ToDoUpsert-123.js") {
        return new Response("fallback", { headers: { "content-type": "text/html" } });
      }
      return new Response("asset", { headers: { "content-type": "text/css" } });
    }),
    /Unexpected asset content type/,
  );
});

void test("rejects an HTML fallback for an asset and an interrupted asset transfer", async () => {
  const htmlAsset = async (target) =>
    new Response(target.pathname === "/" ? html : "<h1>Fallback</h1>", {
      headers: { "content-type": "text/html" },
    });
  await assert.rejects(smokeDeployment(url, "", htmlAsset), /Unexpected asset content type/);

  const interruptedAsset = async (target) => {
    if (target.pathname === "/")
      return new Response(html, { headers: { "content-type": "text/html" } });
    return new Response(
      new ReadableStream({
        start(controller) {
          controller.error(new Error("Asset transfer interrupted"));
        },
      }),
      { headers: { "content-type": "text/javascript" } },
    );
  };
  await assert.rejects(smokeDeployment(url, "", interruptedAsset), /Asset transfer interrupted/);
});

void test("rejects MIME subtype suffixes on built assets", async () => {
  for (const [extension, contentType] of [
    [".js", "text/javascript+json"],
    [".css", "text/css-invalid"],
  ]) {
    await assert.rejects(
      smokeDeployment(url, "", async (target) => {
        const type =
          target.pathname === "/"
            ? "text/html"
            : target.pathname.endsWith(extension)
              ? contentType
              : target.pathname.endsWith(".js")
                ? "text/javascript"
                : "text/css";
        return new Response(target.pathname === "/" ? html : "asset", {
          headers: { "content-type": type },
        });
      }),
      /Unexpected asset content type/,
    );
  }
});

void test("rejects an external redirect without sending the bypass secret to that host", async () => {
  let calls = 0;
  await assert.rejects(
    smokeDeployment(url, "test-secret", async () => {
      calls++;
      return new Response(null, { status: 302, headers: { location: "https://example.com/" } });
    }),
    /outside its origin/,
  );
  assert.equal(calls, 1);
});

void test("rejects login pages and missing built assets", async () => {
  await assert.rejects(
    smokeDeployment(
      url,
      "test-secret",
      async () => new Response("<h1>Sign in</h1>", { headers: { "content-type": "text/html" } }),
    ),
    /application page/,
  );
  await assert.rejects(
    smokeDeployment(
      url,
      "",
      async () =>
        new Response('<div id="root"></div>', { headers: { "content-type": "text/html" } }),
    ),
    /no built JavaScript or stylesheet/,
  );
});
