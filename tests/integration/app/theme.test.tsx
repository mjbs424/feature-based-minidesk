import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useTheme } from "@/app/theme";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.removeItem("minidesk-theme");
  document.documentElement.classList.remove("dark");
});

describe("app theme", () => {
  it("restores a saved preference and persists a user toggle", () => {
    localStorage.setItem("minidesk-theme", "dark");
    const { result } = renderHook(useTheme);
    expect(result.current.theme).toBe("dark");

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    const systemIsDark = matchMedia("(prefers-color-scheme: dark)").matches;
    expect(localStorage.getItem("minidesk-theme")).toBe(systemIsDark ? "light" : null);

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("minidesk-theme")).toBe(systemIsDark ? null : "dark");
  });

  it("synchronizes a preference changed in another tab", async () => {
    localStorage.setItem("minidesk-theme", "light");
    const { result } = renderHook(useTheme);
    localStorage.setItem("minidesk-theme", "dark");
    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: "minidesk-theme" }));
    });
    expect(result.current.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("still changes the visible theme if storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(useTheme);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const initial = result.current.theme;
    act(() => result.current.toggleTheme());
    expect(result.current.theme).not.toBe(initial);
    expect(document.documentElement.classList.contains("dark")).toBe(
      result.current.theme === "dark",
    );
  });
});
