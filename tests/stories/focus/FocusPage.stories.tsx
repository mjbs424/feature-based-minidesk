import type { Meta, StoryObj } from "@storybook/react-vite";
import { FocusPage } from "@/features/focus/FocusPage";

const meta = {
  title: "Pages/Focus",
  component: FocusPage,
  parameters: {
    docs: {
      description: {
        component: "Current Focus route placeholder; feature behavior is not implemented yet.",
      },
    },
  },
} satisfies Meta<typeof FocusPage>;
export default meta;
export const ComingSoon: StoryObj<typeof meta> = {};
