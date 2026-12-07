import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { RouteFailure } from "@/shared/components/RouteFailure";

const reset = fn();
const meta = {
  title: "Shared/Route failure",
  component: RouteFailure,
  args: { error: new Error("Route failed"), reset, info: { componentStack: "" } },
  parameters: {
    docs: { description: { component: "Recovery UI shown when a route fails to render." } },
  },
} satisfies Meta<typeof RouteFailure>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Try again" }));
    await expect(reset).toHaveBeenCalled();
  },
};
