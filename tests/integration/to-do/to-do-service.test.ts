import { afterAll, afterEach, beforeAll, describe, expect, it } from "vite-plus/test";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { client } from "@/shared/api/api-client";
import { API_BASE_URL } from "@/shared/api/api-config";
import { taskService } from "@/features/to-do/services/to-do.service";
import { ApiError } from "@/shared/api/api-error";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";

// Keep even an absolute configured API base on an unreachable test host.
const origin = `http://minidesk.test.invalid${new URL(API_BASE_URL, "http://minidesk.test.invalid").pathname}`;
const server = setupServer();
const previous = client.getConfig();
const apiUrl = (path: string) => `${client.getConfig().baseUrl!.replace(/\/+$/, "")}${path}`;

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
  client.setConfig({ baseUrl: origin, fetch: globalThis.fetch });
});
afterEach(() => server.resetHandlers());
afterAll(() => {
  server.close();
  client.setConfig(previous);
});

describe("To-do service with an intercepted HTTP boundary", () => {
  it("sends the Add task contract and returns the created task", async () => {
    const input = {
      title: "Review release checklist",
      notes: null,
      categoryId: "other",
      dueDate: null,
      startTime: null,
      endTime: null,
    };
    server.use(
      http.post(apiUrl("/tasks"), async ({ request }) => {
        expect(await request.json()).toEqual(input);
        return HttpResponse.json({ ...storyTask, title: input.title }, { status: 201 });
      }),
    );
    await expect(taskService.create(input)).resolves.toMatchObject({ title: input.title });
  });

  it("keeps Add task field errors from a 422 response", async () => {
    server.use(
      http.post(apiUrl("/tasks"), () =>
        HttpResponse.json(
          {
            error: {
              code: "VALIDATION_ERROR",
              message: "Review the marked fields.",
              fields: { title: "Choose another title." },
            },
          },
          { status: 422 },
        ),
      ),
    );
    await expect(taskService.create({ title: "Taken title" })).rejects.toMatchObject({
      name: "ApiError",
      code: "VALIDATION_ERROR",
      fields: { title: "Choose another title." },
    } satisfies Partial<ApiError>);
  });

  it("maps a contracted category response through the real generated client", async () => {
    server.use(
      http.get(apiUrl("/task-categories"), () =>
        HttpResponse.json({ items: [{ id: "work", label: "Work", isDefault: false }] }),
      ),
    );
    await expect(taskService.categories()).resolves.toEqual({
      items: [{ id: "work", label: "Work", isDefault: false }],
    });
  });

  it("preserves a server validation error without treating it as success", async () => {
    server.use(
      http.post(apiUrl("/task-categories"), () =>
        HttpResponse.json(
          {
            error: {
              code: "VALIDATION_ERROR",
              message: "Check category",
              fields: { label: "Too long" },
            },
          },
          { status: 422 },
        ),
      ),
    );
    await expect(taskService.createCategory("x")).rejects.toMatchObject({
      name: "ApiError",
      code: "VALIDATION_ERROR",
      fields: { label: "Too long" },
    } satisfies Partial<ApiError>);
  });
});
