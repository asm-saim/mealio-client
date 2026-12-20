"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Clock, Menu, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV_LINKS } from "@/constants/navlinks";
import { getDashboardPath } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useLogout } from "@/hooks/useLogout";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";
import { UserAvatar } from "./UserAvatar";
import { UserMenu } from "./UserMenu";
import { NotificationBell } from "./NotificationBell";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user, role, isPending } = useCurrentUser();
  const logout = useLogout();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent only on the home page while at the top
  const solid = !isHome || scrolled;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          solid ? "bg-cream/90 shadow-sm backdrop-blur-md" : "bg-transparent"
        )}
      >
        {isHome && (
          <div
            className={cn(
              "hidden overflow-hidden border-b text-xs text-white/85 transition-all duration-300 md:block",
              scrolled
                ? "max-h-0 border-transparent opacity-0"
                : "max-h-10 border-white/15 opacity-100"
            )}
          >
            <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-6">
              <span className="flex items-center gap-2">
                <Clock className="size-3.5" /> Open daily · 8:00 am – 10:00 pm
              </span>

              <a
                href="tel:+8801000000000"
                className="flex items-center gap-2 hover:text-white"
              >
                <Phone className="size-3.5" /> +880 1000 000000
              </a>
            </div>
          </div>
        )}

        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Logo tone={solid ? "dark" : "light"} />

          {/* Desktop links */}
          <ul className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "relative py-2 text-sm font-medium transition-colors",
                    solid
                      ? "text-foreground hover:text-navy"
                      : "text-white/90 hover:text-white"
                  )}
                >
                  {l.label}

                  {isActive(l.href) && (
                    <motion.span
                      layoutId="nav-underline"
                      className="bg-coral absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full"
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right-side actions */}
          <div className="flex items-center gap-2">
            {user && <NotificationBell solid={solid} />}

            {/* Desktop auth area */}
            <div className="hidden items-center gap-2 lg:flex">
              <UserMenu solid={solid} />
            </div>

            {/* Mobile menu */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                aria-label="Open menu"
                className={cn("p-2 lg:hidden", solid ? "text-foreground" : "text-white")}
              >
                <Menu className="size-6" />
              </SheetTrigger>

              <SheetContent side="right" className="bg-cream w-80">
                <SheetTitle className="sr-only">Menu</SheetTitle>

                <div className="mt-10 flex flex-col gap-1 px-4">
                  {NAV_LINKS.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-lg px-3 py-3 text-base font-medium",
                        isActive(l.href) ? "bg-accent text-navy" : "hover:bg-muted"
                      )}
                    >
                      {l.label}
                    </Link>
                  ))}

                  {!isPending && (
                    <div className="mt-6 flex flex-col gap-2 border-t pt-6">
                      {user ? (
                        <>
                          <div className="flex items-center gap-3 px-3 pb-2">
                            <UserAvatar name={user.name} image={user.image} />

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">
                                {user.name}
                              </p>
                              <p className="text-muted-foreground truncate text-xs">
                                {user.email}
                              </p>
                            </div>
                          </div>

                          <Button
                            render={<Link href={getDashboardPath(role)} />}
                            nativeButton={false}
                            onClick={() => setOpen(false)}
                          >
                            Dashboard
                          </Button>

                          <Button
                            variant="outline"
                            className="text-destructive"
                            onClick={async () => {
                              setOpen(false);
                              await logout();
                            }}
                          >
                            Logout
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            render={<Link href="/login" />}
                            nativeButton={false}
                            variant="outline"
                            onClick={() => setOpen(false)}
                          >
                            Login
                          </Button>

                          <Button
                            render={<Link href="/register" />}
                            nativeButton={false}
                            variant="accent"
                            onClick={() => setOpen(false)}
                          >
                            Register
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </header>

      {/* Inner pages need space under the fixed navbar; the home hero goes behind it */}
      {!isHome && <div className="h-20" />}
    </>
  );
}
