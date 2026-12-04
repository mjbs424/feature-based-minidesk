import { userEvent, within } from "storybook/test";

export async function retryStoryRequest(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(await canvas.findByRole("button", { name: "Retry" }));
  return canvas;
}
