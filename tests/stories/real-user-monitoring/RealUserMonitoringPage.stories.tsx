import type { Meta, StoryObj } from "@storybook/react-vite";
import { RealUserMonitoringPage } from "@/features/real-user-monitoring/RealUserMonitoringPage";

const meta = {
  title: "Pages/Real-user monitoring",
  component: RealUserMonitoringPage,
  parameters: {
    docs: {
      description: {
        component:
          "Current monitoring route placeholder; metrics and collection are not implemented yet.",
      },
    },
  },
} satisfies Meta<typeof RealUserMonitoringPage>;
export default meta;
export const ComingSoon: StoryObj<typeof meta> = {};
