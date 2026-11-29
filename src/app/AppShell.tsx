import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ChartNoAxesColumn, CheckSquare2, Focus, Menu, Moon, Sun, Wallet } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { useTheme } from "./theme.ts";

const pages = [
  { label: "To-do", to: "/", icon: CheckSquare2 },
  { label: "Expenses", to: "/expenses", icon: Wallet },
  { label: "Focus", to: "/focus", icon: Focus },
  { label: "Real-user monitoring", to: "/real-user-monitoring", icon: ChartNoAxesColumn },
] as const;

type Page = (typeof pages)[number];

function Brand() {
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap text-xl font-bold tracking-tight">
      <svg className="size-11 shrink-0 drop-shadow-sm" aria-hidden="true" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="14" fill="var(--primary)" />
        <path
          d="M14 42V22l9 11 9-11 9 11 9-11v20"
          fill="none"
          stroke="var(--primary-foreground)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="5"
        />
      </svg>
      <span>MiniDesk</span>
    </span>
  );
}

function ThemeButton({ theme, toggleTheme }: ReturnType<typeof useTheme>) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <Button
      variant="outline"
      size="icon-lg"
      className="size-11 shadow-sm"
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      onClick={toggleTheme}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

function NavigationLink({ page, mobile }: { page: Page; mobile: boolean }) {
  const link = (
    <Link
      to={page.to}
      activeOptions={{ exact: true }}
      activeProps={{ "aria-current": "page" }}
      className="group grid min-h-14 grid-cols-[4.5rem_minmax(0,1fr)] items-center rounded-lg text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset"
    >
      <span className="relative grid h-14 w-18 place-items-center text-sidebar-primary-foreground">
        <page.icon aria-hidden="true" className="size-5" />
      </span>
      <span className="mx-2 flex min-h-11 items-center rounded-lg border-l-4 border-transparent px-3 text-sm group-hover:bg-sidebar-accent group-hover:text-sidebar-accent-foreground group-aria-[current=page]:border-sidebar-primary group-aria-[current=page]:bg-sidebar-accent group-aria-[current=page]:font-semibold group-aria-[current=page]:text-sidebar-accent-foreground">
        {page.label}
      </span>
    </Link>
  );
  return mobile ? <SheetClose render={link} /> : link;
}

function NavigationPanel({ mobile = false }: { mobile?: boolean }) {
  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-[var(--surface-shadow-strong)]">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-18 bg-sidebar-primary" />
      <div className="relative shrink-0 py-8 pr-4 pl-22">
        <Brand />
      </div>
      <nav aria-label="Features" className="relative min-h-0 flex-1 overflow-y-auto">
        <ul className="flex flex-col gap-1">
          {pages.map((page) => (
            <li key={page.to}>
              <NavigationLink page={page} mobile={mobile} />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function MobileHeader(themeControl: ReturnType<typeof useTheme>) {
  return (
    <header className="flex min-h-17 items-center justify-between gap-4 lg:hidden">
      <Brand />
      <div className="flex items-center gap-3">
        <ThemeButton {...themeControl} />
        <Sheet>
          <SheetTrigger render={<Button variant="outline" size="icon-lg" className="size-11" />}>
            <Menu aria-hidden="true" />
            <span className="sr-only">Open navigation</span>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-80 max-w-[calc(100vw-2rem)] gap-0 border-0 bg-transparent p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>MiniDesk navigation</SheetTitle>
            </SheetHeader>
            <NavigationPanel mobile />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function AppShell() {
  const themeControl = useTheme();
  return <AppShellContent themeControl={themeControl} />;
}

export function AppShellContent({ themeControl }: { themeControl: ReturnType<typeof useTheme> }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const currentPage = pages.find((page) => page.to === pathname)?.label ?? "Page not found";

  return (
    <div className="min-h-dvh px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-4">
      <a
        className="fixed top-2 left-2 z-60 -translate-y-[200%] rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-ring"
        href="#main-content"
      >
        Skip to content
      </a>
      <aside className="hidden lg:sticky lg:top-4 lg:block lg:h-[calc(100dvh-2rem)]">
        <NavigationPanel />
      </aside>
      <div className="min-w-0">
        <MobileHeader {...themeControl} />
        <Card className="hidden min-h-17 w-full items-center justify-between gap-4 rounded-xl px-6 py-3 text-muted-foreground shadow-[var(--surface-shadow)] lg:flex lg:flex-row">
          <span>Workspace</span>
          <div className="flex items-center gap-3">
            <span>{currentPage}</span>
            <ThemeButton {...themeControl} />
          </div>
        </Card>
        <main id="main-content" className="min-w-0 pt-4 pb-8" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
