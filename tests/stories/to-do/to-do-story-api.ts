import { http } from "msw";
import type { MswApi } from "msw-storybook-addon/types";
import { API_BASE_URL } from "@/shared/api/api-config";
import type { Task, TaskPatch } from "@/shared/api/generated/types.gen";
import { storyCategories, storyTask } from "../../fixtures/to-do/to-do-story-fixtures";

type Handler = (request: Request) => Response | Promise<Response>;

export function installToDoStoryApi(msw: MswApi) {
  const apiBasePath = new URL(API_BASE_URL, "http://storybook.local").pathname;
  const apiBasePattern = apiBasePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const requests: Request[] = [];
  const routes = new Map<string, Handler>();
  let task = structuredClone(storyTask);

  routes.set("GET /task-categories", () => Response.json({ items: storyCategories }));
  routes.set("GET /tasks", () => Response.json({ items: [task], nextCursor: null }));
  routes.set("GET /tasks/summary", () =>
    Response.json({ today: 2, upcoming: 3, completed: 3, total: 8 }),
  );
  routes.set("POST /tasks", () => Response.json(task, { status: 201 }));
  routes.set(`GET /tasks/${task.id}`, () => Response.json(task));
  routes.set(`PATCH /tasks/${task.id}`, async (request) => {
    const patch = (await request.json()) as TaskPatch;
    task = { ...task, ...patch, version: task.version + 1 };
    return Response.json(task);
  });
  routes.set(`DELETE /tasks/${task.id}`, () => new Response(null, { status: 204 }));

  msw.use(
    http.all(
      new RegExp(`${apiBasePattern}/(?:tasks|task-categories)(?:/|$)`),
      async ({ request }) => {
        requests.push(request.clone());
        const pathname = new URL(request.url).pathname.slice(apiBasePath.length);
        const handler = routes.get(`${request.method} ${pathname}`);
        if (!handler) throw new Error(`Unexpected story request: ${request.method} ${pathname}`);
        return handler(request);
      },
    ),
  );

  return {
    requests,
    respond(method: string, path: string, handler: Handler) {
      routes.set(`${method} ${path}`, handler);
    },
    respondInOrder(method: string, path: string, first: Handler, ...following: Handler[]) {
      const handlers = [first, ...following];
      let index = 0;
      routes.set(`${method} ${path}`, (request) =>
        handlers[Math.min(index++, handlers.length - 1)](request),
      );
    },
    setTask(value: Task) {
      task = value;
    },
  };
}

export type ToDoStoryApi = ReturnType<typeof installToDoStoryApi>;

export function storyApiError(message = "The service is temporarily unavailable", status = 503) {
  return Response.json({ error: { code: "SERVICE_UNAVAILABLE", message } }, { status });
}
