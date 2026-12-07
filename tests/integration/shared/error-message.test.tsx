import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ErrorMessage } from "@/shared/components/ErrorMessage";

afterEach(cleanup);

describe("shared request error", () => {
  it("announces the error and lets the user retry", () => {
    const retry = vi.fn();
    render(<ErrorMessage message="Connection lost" onRetry={retry} />);
    expect(screen.getByRole("alert").textContent).toContain("Connection lost");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
