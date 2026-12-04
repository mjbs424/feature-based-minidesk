import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { BadgeCheck, Bell, ChevronRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemFooter,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/shared/ui/item";

function ItemExamples() {
  return (
    <ItemGroup className="w-full max-w-md gap-2">
      <Item variant="outline" render={<li />}>
        <ItemHeader>
          <ItemTitle>Project setup</ItemTitle>
          <span className="text-muted-foreground">2 tasks</span>
        </ItemHeader>
        <ItemContent>
          <ItemDescription>Complete the initial workspace setup.</ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-muted-foreground">Updated just now</span>
          <Button variant="outline" size="sm">
            View
          </Button>
        </ItemFooter>
      </Item>
      <Item variant="outline" size="sm" render={<li />}>
        <ItemMedia variant="icon">
          <BadgeCheck aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Account verified</ItemTitle>
          <ItemDescription>Your profile information is up to date.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="icon" aria-label="Open account details">
            <ChevronRight aria-hidden="true" />
          </Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item variant="muted" size="sm" render={<li />}>
        <ItemMedia variant="icon">
          <Bell aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Notifications</ItemTitle>
          <ItemDescription>Choose which updates you want to receive.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}

const meta = {
  title: "Shared/UI/Item",
  component: ItemExamples,
  parameters: { layout: "centered" },
} satisfies Meta<typeof ItemExamples>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const VisibleSeparator: Story = {
  tags: ["to-do-coverage"],
  play: async ({ canvasElement }) => {
    const separator = canvasElement.querySelector<HTMLElement>('[data-slot="item-separator"]')!;
    await expect(separator.getAttribute("data-orientation")).toBe("horizontal");
    await expect(separator.getBoundingClientRect().height).toBe(1);
    await expect(separator.getBoundingClientRect().width).toBeGreaterThan(0);
  },
};
