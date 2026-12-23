"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import { LogOut, Menu, Shield, ShieldAlert, User as UserIcon, UserCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitials } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import { BrandLogo } from "./brand-logo";
import { ThemeToggle } from "./theme-toggle";
import { WsStatusBadge } from "./ws-status-badge";

interface NavItem {
  href: string;
  label: string;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Leaderboard" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/reports", label: "Reports" },
  { href: "/admin", label: "Admin", adminOnly: true },
];

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isInitializing, logout, logoutAll } = useAuth();
  const [openMenuPath, setOpenMenuPath] = React.useState<string | null>(null);
  const mobileMenuOpen = openMenuPath === pathname;

  const visibleItems = React.useMemo(
    () => NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === "ADMIN"),
    [user?.role],
  );

  React.useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  async function handleLogout() {
    await logout();
    toast.success("Signed out.");
    router.replace("/");
  }

  async function handleLogoutAll() {
    try {
      await logoutAll();
      toast.success("Signed out from all devices.");
      router.replace("/");
    } catch {
      toast.error("Could not revoke all sessions, but local session was cleared.");
      router.replace("/");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <BrandLogo />
        </div>

        {/* Desktop Primary Navigation */}
        <nav aria-label="Primary navigation" className="hidden h-full items-center gap-1 md:flex">
          {visibleItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-full items-center px-3 text-sm font-semibold transition-colors duration-100",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  {item.adminOnly && <Shield className="size-3.5 text-primary" />}
                  {item.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <WsStatusBadge className="hidden sm:inline-flex" />
          <ThemeToggle />

          {isInitializing ? (
            <Skeleton className="hidden h-9 w-28 rounded-lg sm:block" />
          ) : isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    className="h-9 gap-2 bg-card pr-2.5 pl-1.5"
                    aria-label="Open account menu"
                  />
                }
              >
                <Avatar className="size-6 border border-border">
                  <AvatarFallback className="bg-accent font-mono text-[11px] font-semibold text-foreground">
                    {getInitials(user.displayName, user.username)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-[120px] truncate text-sm font-medium sm:inline">
                  @{user.username}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {user.displayName}
                    </span>
                    <span className="truncate font-mono text-xs text-muted-foreground">
                      @{user.username}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => router.push("/profile")}>
                    <UserIcon className="size-4" />
                    My Profile & History
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push(`/players/${user.username}`)}>
                    <UserCircle className="size-4" />
                    Public Player Page
                  </DropdownMenuItem>
                  {user.role === "ADMIN" && (
                    <DropdownMenuItem onClick={() => router.push("/admin")}>
                      <Shield className="size-4" />
                      Admin Studio
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => void handleLogout()}>
                    <LogOut className="size-4" />
                    Sign Out
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => void handleLogoutAll()}>
                    <ShieldAlert className="size-4" />
                    Sign Out All Devices
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3.5 font-semibold")}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: "default" }), "h-9 px-3.5 font-semibold")}
              >
                Get Started
              </Link>
            </div>
          )}

          <Button
            variant="outline"
            size="icon"
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpenMenuPath((prev) => (prev === pathname ? null : pathname))}
            className="size-9 bg-card md:hidden"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="overflow-hidden border-t border-border bg-card md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Navigation
                </span>
                <WsStatusBadge />
              </div>

              {visibleItems.map((item) => {
                const active = isNavItemActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                      active
                        ? "border-l-2 border-l-primary bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {item.adminOnly && <Shield className="size-3.5 text-primary" />}
                    {item.label}
                  </Link>
                );
              })}

              {!isInitializing && !isAuthenticated && (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3 sm:hidden">
                  <Link
                    href="/login"
                    className={cn(buttonVariants({ variant: "outline" }), "h-9 font-semibold")}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className={cn(buttonVariants({ variant: "default" }), "h-9 font-semibold")}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
