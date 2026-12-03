import { client } from "@/shared/api/api-client";
import type { Task, TaskPatch } from "@/shared/api/generated/types.gen";
import { storyCategories, storyTask } from "./fixtures/to-do-story-fixtures";

type Handler = (request: Request) => Response | Promise<Response>;

export function installToDoStoryApi() {
  const previous = client.getConfig();
  const previousFetch = previous.fetch;
  const requests: Request[] = [];
  const routes = new Map<string, Handler>();
  let task = structuredClone(storyTask);

  routes.set("GET /task-categories", () => Response.json({ items: storyCategories }));
  routes.set("GET /tasks", () => Response.json({ items: [task], nextCursor: null }));
  routes.set("POST /tasks", () => Response.json(task, { status: 201 }));
  routes.set(`GET /tasks/${task.id}`, () => Response.json(task));
  routes.set(`PATCH /tasks/${task.id}`, async (request) => {
    const patch = (await request.json()) as TaskPatch;
    task = { ...task, ...patch, version: task.version + 1 };
    return Response.json(task);
  });
  routes.set(`DELETE /tasks/${task.id}`, () => new Response(null, { status: 204 }));

  client.setConfig({
    fetch: async (input, init) => {
      const request = new Request(input, init);
      requests.push(request.clone());
      const pathname = new URL(request.url).pathname.replace(
        /^.*(?=\/(?:tasks|task-categories)(?:\/|$))/,
        "",
      );
      const handler = routes.get(`${request.method} ${pathname}`);
      if (!handler) throw new Error(`Unexpected story request: ${request.method} ${pathname}`);
      return handler(request);
    },
  });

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
    restore(this: void) {
      client.setConfig({ ...previous, fetch: previousFetch });
    },
  };
}

export type ToDoStoryApi = ReturnType<typeof installToDoStoryApi>;

export function storyApiError(message = "The service is temporarily unavailable", status = 503) {
  return Response.json({ error: { code: "SERVICE_UNAVAILABLE", message } }, { status });
}
