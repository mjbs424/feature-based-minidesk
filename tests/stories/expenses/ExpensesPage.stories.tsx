import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExpensesPage } from "@/features/expenses/ExpensesPage";

const meta = {
  title: "Pages/Expenses",
  component: ExpensesPage,
  parameters: {
    docs: {
      description: {
        component: "Current Expenses route placeholder; feature behavior is not implemented yet.",
      },
    },
  },
} satisfies Meta<typeof ExpensesPage>;
export default meta;
export const ComingSoon: StoryObj<typeof meta> = {};
