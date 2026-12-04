import type { Meta, StoryObj } from "@storybook/react-vite";
import { Menu } from "lucide-react";
import { Button } from "@/shared/ui/button";

const meta = {
  title: "Shared/Button",
  component: Button,
  args: {
    children: "Continue",
    size: "default",
    variant: "default",
  },
  argTypes: {
    className: { control: false },
    size: {
      control: "select",
      options: ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"],
    },
    variant: {
      control: "select",
      options: ["default", "secondary", "outline", "ghost", "destructive", "link"],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Outline: Story = { args: { variant: "outline" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Delete" } };
export const Link: Story = { args: { variant: "link", children: "View details" } };
export const Disabled: Story = { args: { disabled: true } };
export const IconOutline: Story = {
  args: {
    "aria-label": "Open navigation",
    children: <Menu aria-hidden="true" />,
    size: "icon-lg",
    variant: "outline",
  },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  args: { variant: "outline" },
};
