import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

function FieldPreview({ error }: { error?: string }) {
  return (
    <div className="w-72">
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor="field-story-input">Email</FieldLabel>
        <Input
          id="field-story-input"
          type="email"
          placeholder="name@example.com"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "field-story-error" : undefined}
        />
        <FieldError id="field-story-error">{error}</FieldError>
      </Field>
    </div>
  );
}

const meta = {
  title: "UI/Field",
  component: FieldPreview,
  args: {},
  parameters: { layout: "centered" },
} satisfies Meta<typeof FieldPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { error: "Enter a valid email address." } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
