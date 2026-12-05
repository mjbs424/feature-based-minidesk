import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorMessage } from "@/shared/components/ErrorMessage";

const meta = {
  title: "Shared/Error message",
  component: ErrorMessage,
  args: {
    message: "Could not connect to the service. Check that it is running and try again.",
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof ErrorMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = {};
export const InlineWithRetry: Story = { args: { onRetry: () => {} } };
export const PanelWithRetry: Story = { args: { variant: "panel", onRetry: () => {} } };
export const Page: Story = { args: { variant: "page" } };
export const PageWithCustomClass: Story = {
  args: { variant: "page", className: "max-w-2xl" },
};
export const MobileDark: Story = {
  args: { variant: "page", onRetry: () => {} },
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
