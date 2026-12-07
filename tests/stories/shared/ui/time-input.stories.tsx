import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TimeInput } from "@/shared/ui/time-input";

const options = ["09:00", "09:30", "10:00", "10:30"];

function TimeInputPreview({
  initialValue = "",
  error,
  disabled,
  options: availableOptions = options,
}: {
  initialValue?: string;
  error?: string;
  disabled?: boolean;
  options?: string[];
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="w-72">
      <TimeInput
        label="Start time"
        value={value}
        onChange={setValue}
        options={availableOptions}
        error={error}
        disabled={disabled}
      />
    </div>
  );
}

const meta = {
  title: "UI/Time input",
  component: TimeInputPreview,
  args: {},
  parameters: { layout: "centered" },
} satisfies Meta<typeof TimeInputPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Selected: Story = { args: { initialValue: "09:30" } };
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { error: "Choose a valid time." } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const LongListScrollArrows: Story = {
  tags: ["to-do-coverage"],
  args: {
    options: Array.from(
      { length: 48 },
      (_, index) => `${String(Math.floor(index / 2)).padStart(2, "0")}:${index % 2 ? "30" : "00"}`,
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "Start time" }));
    const body = within(canvasElement.ownerDocument.body);
    const list = await body.findByRole("listbox");
    await waitFor(() => expect(list.scrollHeight).toBeGreaterThan(list.clientHeight));
    await waitFor(() =>
      expect(
        body
          .getByRole("listbox")
          .parentElement?.querySelector('[data-slot="select-scroll-down-button"]'),
      ).toBeTruthy(),
    );
  },
};
