import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ToDoPage } from "@/features/to-do/ToDoPage";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi } from "./to-do-story-api";

const meta = {
  title: "To-do/Page",
  component: ToDoPage,
  decorators: [
    (Story) => (
      <ToDoStoryProviders>
        <Story />
      </ToDoStoryProviders>
    ),
  ],
  beforeEach: ({ msw }) => {
    const api = installToDoStoryApi(msw);
    api.respond("GET", "/tasks/summary", () =>
      Response.json({ today: 1, upcoming: 0, completed: 0, total: 1 }),
    );
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "Current To-do route composition with its summary, filters and task sections.",
      },
    },
  },
} satisfies Meta<typeof ToDoPage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { name: "My tasks" })).toBeVisible();
  },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
