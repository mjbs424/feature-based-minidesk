import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardContent } from "@/shared/ui/card";

const meta = {
  title: "Shared/Card",
  component: Card,
  args: { size: "default" },
  argTypes: {
    size: { control: "select", options: ["default", "sm"] },
  },
  render: (args) => (
    <Card {...args} className="max-w-md">
      <CardContent>
        <h2 className="font-semibold">Card title</h2>
        <p className="mt-2 text-muted-foreground">
          Content uses the card spacing and theme tokens.
        </p>
      </CardContent>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
export const Dark: Story = { globals: { theme: "dark" } };
