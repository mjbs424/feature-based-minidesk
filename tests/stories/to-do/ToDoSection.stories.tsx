import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ToDoSection } from "@/features/to-do/components/ToDoSection";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";
import { retryStoryRequest } from "./to-do-story-interactions";

type State = "loading" | "empty" | "filtered" | "error" | "loaded";
let api: ToDoStoryApi;

function ToDoSectionStates({ state = "empty" }: { state?: State }) {
  return (
    <ToDoStoryProviders initialSearch={state === "filtered" ? "q=missing" : ""}>
      <div className="mx-auto w-full max-w-3xl">
        <ToDoSection view="today" />
      </div>
    </ToDoStoryProviders>
  );
}

function taskListResponse(state: State) {
  if (state === "loading") return new Promise<Response>(() => undefined);
  if (state === "error") return storyApiError();
  return Response.json({ items: state === "loaded" ? [storyTask] : [], nextCursor: null });
}

const meta = {
  title: "To-do/Task section states",
  component: ToDoSectionStates,
  tags: ["to-do-coverage"],
  args: { state: "empty" },
  argTypes: {
    state: { control: "select", options: ["loading", "empty", "filtered", "error", "loaded"] },
  },
  parameters: { layout: "fullscreen" },
  beforeEach: ({ args, msw }) => {
    api = installToDoStoryApi(msw);
    api.respond("GET", "/tasks", () => taskListResponse(args.state ?? "empty"));
  },
} satisfies Meta<typeof ToDoSectionStates>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Your day is clear")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Add task" })).toBeVisible();
    await expect(canvas.getByText("0 tasks")).toBeVisible();
  },
};
export const Loading: Story = {
  args: { state: "loading" },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("status", { name: "Loading today tasks" }),
    ).toBeVisible();
    await expect(within(canvasElement).queryByText("0 tasks")).not.toBeInTheDocument();
  },
};
export const Filtered: Story = {
  args: { state: "filtered" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("No matching tasks")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Add task" })).not.toBeInTheDocument();
    await expect(
      new URL(
        api.requests.find((request) => new URL(request.url).pathname.endsWith("/tasks"))!.url,
      ).searchParams.get("q"),
    ).toBe("missing");
  },
};
export const Error: Story = {
  args: { state: "error" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Retry" })).toBeEnabled();
  },
};
export const Loaded: Story = {
  args: { state: "loaded" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText(storyTask.title)).toBeVisible();
    await expect(canvas.getByRole("list")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  },
};
export const Retry: Story = {
  args: { state: "loaded" },
  beforeEach: () => {
    api.respondInOrder(
      "GET",
      "/tasks",
      () => storyApiError(),
      () => taskListResponse("loaded"),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = await retryStoryRequest(canvasElement);
    await expect(await canvas.findByText(storyTask.title)).toBeVisible();
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
};
export const Pagination: Story = {
  args: { state: "loaded" },
  beforeEach: () => {
    api.respond("GET", "/tasks", (request) => {
      if (new URL(request.url).searchParams.has("cursor"))
        return Response.json({
          items: [storyTask, { ...storyTask, id: "second-task", title: "Second task" }],
          nextCursor: null,
        });
      return Response.json({ items: [storyTask], nextCursor: "page-2" });
    });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Load more" }));
    await expect(await canvas.findByText("Second task")).toBeVisible();
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(2));
    await expect(canvas.getAllByText(storyTask.title)).toHaveLength(1);
    await expect(canvas.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  },
};
export const MobileDark: Story = {
  ...Empty,
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const RetryNextPageKeepsRows: Story = {
  args: { state: "loaded" },
  beforeEach: () => {
    api.respondInOrder(
      "GET",
      "/tasks",
      () => Response.json({ items: [storyTask], nextCursor: "page-2" }),
      () => storyApiError(),
      () =>
        Response.json({
          items: [{ ...storyTask, id: "second", title: "Second task" }],
          nextCursor: null,
        }),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = await retryLoadedSection(canvasElement, "Load more");
    await expect(await canvas.findByText("Second task")).toBeVisible();
    await expect(canvas.getByText(storyTask.title)).toBeVisible();
    await expect(lastListCursor()).toBe("page-2");
  },
};

export const RetryRefetchKeepsRows: Story = {
  args: { state: "loaded" },
  beforeEach: () => {
    api.respondInOrder(
      "GET",
      "/tasks",
      () => taskListResponse("loaded"),
      () => storyApiError(),
      () => taskListResponse("loaded"),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = await retryLoadedSection(canvasElement, `Complete ${storyTask.title}`);
    await waitFor(() => expect(canvas.queryByRole("alert")).not.toBeInTheDocument());
    await expect(canvas.getByText(storyTask.title)).toBeVisible();
    await expect(lastListCursor()).toBe(null);
  },
};

async function retryLoadedSection(canvasElement: HTMLElement, action: string) {
  const canvas = within(canvasElement);
  await userEvent.click(await canvas.findByRole("button", { name: action }));
  await expect(await canvas.findByRole("alert")).toBeVisible();
  await expect(canvas.getByText(storyTask.title)).toBeVisible();
  await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
  return canvas;
}

function lastListCursor() {
  const request = api.requests
    .filter((item) => new URL(item.url).pathname.endsWith("/tasks"))
    .at(-1)!;
  return new URL(request.url).searchParams.get("cursor");
}
