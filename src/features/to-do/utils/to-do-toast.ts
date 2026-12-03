import { toast as sonnerToast } from "sonner";
import { taskErrorText } from "./to-do-error-text";

export const toast = {
  success: sonnerToast.success,
  error(error: unknown) {
    sonnerToast.error(taskErrorText(error));
  },
};
