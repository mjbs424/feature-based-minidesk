import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DateInput } from "@/shared/ui/date-input";

function DateInputPreview({ initialValue = "", error }: { initialValue?: string; error?: string }) {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="w-72">
      <DateInput value={value} onChange={setValue} label="Due date" error={error} />
    </div>
  );
}

const meta = {
  title: "UI/Date input",
  component: DateInputPreview,
  args: {},
  parameters: { layout: "centered" },
} satisfies Meta<typeof DateInputPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Selected: Story = { args: { initialValue: "2026-12-02" } };
export const Error: Story = { args: { error: "Choose a valid date." } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const SelectedMonthAndKeyboard: Story = {
  tags: ["to-do-coverage"],
  args: { initialValue: "2028-01-15" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Due date" }));
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() => expect(body.getByText("January 2028")).toBeVisible());
    const selected = body.getByRole("button", { name: /Saturday, January 15/ });
    selected.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(body.getByRole("button", { name: /Sunday, January 16/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Due date" })).toHaveTextContent("2028-01-16");
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Choose date" })).not.toBeInTheDocument(),
    );
  },
};
