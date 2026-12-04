import { Link, Outlet } from "@tanstack/react-router";
import { ChartNoAxesColumn, CheckSquare2, Focus, Menu, Moon, Sun, Wallet } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { useTheme } from "./theme.ts";
import { Toaster } from "@/shared/ui/sonner";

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

function ThemeButton({
  theme,
  toggleTheme,
  inRail = false,
}: ReturnType<typeof useTheme> & { inRail?: boolean }) {
  const { nextTheme, Icon } = themeButtons[theme];
  return (
    <Button
      variant={inRail ? "ghost" : "outline"}
      size="icon-lg"
      className={
        inRail
          ? "size-11 text-sidebar-primary-foreground hover:bg-black/10 hover:text-sidebar-primary-foreground"
          : "size-11 shadow-sm"
      }
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      onClick={toggleTheme}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

const themeButtons = {
  dark: { nextTheme: "light", Icon: Sun },
  light: { nextTheme: "dark", Icon: Moon },
};

function NavigationLink({ page, mobile }: { page: Page; mobile: boolean }) {
  const link = (
    <Link
      to={page.to}
      activeOptions={{ exact: true }}
      activeProps={{ "aria-current": "page" }}
      className="group grid min-h-14 grid-cols-navigation items-center rounded-lg text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset"
    >
      <span className="relative grid h-14 w-18 place-items-center text-sidebar-primary-foreground">
        <page.icon aria-hidden="true" className="size-5" />
      </span>
      <span className="mx-2 flex min-h-11 items-center rounded-lg border-l-4 border-transparent px-3 text-sm group-hover:bg-sidebar-accent group-hover:text-sidebar-accent-foreground group-aria-[current=page]:border-sidebar-primary group-aria-[current=page]:bg-sidebar-accent group-aria-[current=page]:font-semibold group-aria-[current=page]:text-sidebar-accent-foreground">
        {page.label}
      </span>
    </Link>
  );
  return mobile ? <SheetClose nativeButton={false} render={link} /> : link;
}

function NavigationPanel({
  mobile = false,
  themeControl,
}: {
  mobile?: boolean;
  themeControl: ReturnType<typeof useTheme>;
}) {
  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-sidebar-border bg-sidebar shadow-surface-strong">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-18 bg-sidebar-primary" />
      <div className="relative shrink-0 py-8 pr-4 pl-22">
        <div className="absolute top-1/2 left-3 -translate-y-1/2">
          <ThemeButton {...themeControl} inRail />
        </div>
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

function MobileHeader({ themeControl }: { themeControl: ReturnType<typeof useTheme> }) {
  return (
    <header className="flex min-h-17 items-center justify-between gap-4 lg:hidden">
      <Brand />
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger render={<Button variant="outline" size="icon-lg" className="size-11" />}>
            <Menu aria-hidden="true" />
            <span className="sr-only">Open navigation</span>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-80 max-w-inset-viewport gap-0 border-0 bg-transparent p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>MiniDesk navigation</SheetTitle>
            </SheetHeader>
            <NavigationPanel mobile themeControl={themeControl} />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function AppShellContent({ themeControl }: { themeControl: ReturnType<typeof useTheme> }) {
  return (
    <div className="min-h-dvh px-4 pt-safe-top pb-safe-bottom lg:grid lg:grid-cols-shell lg:items-start lg:gap-4">
      <a
        className="fixed top-2 left-2 z-60 -translate-y-2/1 rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-ring"
        href="#main-content"
      >
        Skip to content
      </a>
      <aside className="hidden lg:sticky lg:top-4 lg:block lg:h-sidebar">
        <NavigationPanel themeControl={themeControl} />
      </aside>
      <div className="min-w-0">
        <MobileHeader themeControl={themeControl} />
        <main id="main-content" className="min-w-0 pt-4 pb-8" tabIndex={-1}>
          <Outlet />
        </main>
        <Toaster theme={themeControl.theme} position="top-right" richColors />
      </div>
    </div>
  );
}

export function AppShell() {
  const themeControl = useTheme();
  return <AppShellContent themeControl={themeControl} />;
}
