import { fireEvent, screen } from "@testing-library/react";
import { it } from "vite-plus/test";

it("boots the real router and renders a direct feature URL", async () => {
  window.history.replaceState(null, "", "/expenses");
  const root = document.createElement("div");
  root.id = "root";
  document.body.append(root);

  await import("@/app/main");

  await screen.findByText("Expenses", { selector: "h1" });
  fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
  await screen.findByRole("navigation");
});
