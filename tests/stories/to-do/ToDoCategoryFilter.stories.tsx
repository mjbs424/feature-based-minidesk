import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoCategoryFilter } from "@/features/to-do/components/ToDoCategoryFilter";
import { ToDoApiPreview } from "./ToDoApiPreview";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";
import { desktopLightGlobals, mobileDarkGlobals } from "../story-globals";

let respond: (state: "loading" | "error") => void;
let api: ToDoStoryApi;

function ToDoCategoryFilterPreview({ initialCategoryId }: { initialCategoryId?: string }) {
  return (
    <ToDoApiPreview
      initialSearch={initialCategoryId ? `categoryId=${initialCategoryId}` : undefined}
    >
      <ToDoCategoryFilter />
    </ToDoApiPreview>
  );
}

const meta = {
  title: "To-do/ToDoCategoryFilter",
  component: ToDoCategoryFilterPreview,
  parameters: { layout: "centered" },
  beforeEach: ({ msw }) => {
    api = installToDoStoryApi(msw);
    api.respond("GET", "/task-categories", () =>
      Response.json({ items: [{ id: "personal", label: "Personal", isDefault: true }] }),
    );
    respond = (state) => {
      api.respond(
        "GET",
        "/task-categories",
        state === "loading" ? () => new Promise<Response>(() => undefined) : () => storyApiError(),
      );
    };
  },
} satisfies Meta<typeof ToDoCategoryFilterPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: desktopLightGlobals,
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("button", { name: "Filter by category" }),
    ).toBeVisible();
  },
};

export const MobileDark: Story = {
  globals: mobileDarkGlobals,
  play: DesktopLight.play,
};

export const Loading: Story = { beforeEach: () => respond("loading") };

export const ErrorRetry: Story = {
  tags: ["to-do-coverage"],
  beforeEach: () => respond("error"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole("button", { name: "Categories could not load" });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const retry = await body.findByRole("button", { name: "Retry categories" });
    await waitFor(() => expect(retry).toBeVisible());
    retry.focus();
    await waitFor(() => expect(retry).toHaveFocus());
    const requestsBeforeRetry = api.requests.length;
    let finishRetry!: (response: Response) => void;
    const retryResponse = new Promise<Response>((resolve) => (finishRetry = resolve));
    api.respond("GET", "/task-categories", () => retryResponse);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(api.requests).toHaveLength(requestsBeforeRetry + 1));
    await canvas.findByRole("button", { name: "Loading categories" });
    finishRetry(storyApiError());
    const retryTrigger = await canvas.findByRole("button", { name: "Categories could not load" });
    if (!body.queryByRole("button", { name: "Retry categories" })) {
      await userEvent.click(retryTrigger);
    }
    const retryAfterRefetch = await body.findByRole("button", { name: "Retry categories" });
    await waitFor(() => expect(retryAfterRefetch).toBeVisible());
    await expect(body.getByText(/temporarily unavailable/i)).toBeVisible();
  },
};

export const ClearCategoryAfterLoadFailure: Story = {
  tags: ["to-do-coverage"],
  beforeEach: () => respond("error"),
  args: { initialCategoryId: "personal" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", {
        name: "Categories could not load; category filter active",
      }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("button", { name: "Clear category filter" }));
    await expect(
      await canvas.findByRole("button", { name: "Categories could not load" }),
    ).toBeVisible();
  },
};

export const ActiveCategory: Story = {
  tags: ["to-do-coverage"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Filter by category" }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("radio", { name: "Personal" }));
    await userEvent.click(body.getByRole("button", { name: "Apply" }));
    await expect(
      await canvas.findByRole("button", { name: "Filter by category; Active category: Personal" }),
    ).toBeVisible();
    const active = canvas.getByRole("button", {
      name: "Filter by category; Active category: Personal",
    });
    await expect(active).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(active);
    await waitFor(() => expect(body.getByRole("radio", { name: "Personal" })).toBeVisible());
  },
};
