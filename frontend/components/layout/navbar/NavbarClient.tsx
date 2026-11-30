"use client";

import { useState, useEffect, useMemo } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import Image from "next/image";
import clsx from "clsx";
import Button from "@/components/ui/Button";
import type { ComponentProps } from "react";

type Href = ComponentProps<typeof Link>["href"];
type NavItem = { name: string; href: Href };

export default function NavbarClient({
  locale,
  brand,
  logoAlt,
  labels,
  navItems,
  requestHref,
}: {
  locale: string;
  brand: string;
  logoAlt: string;
  labels: {
    toggleMenu: string;
    toggleTheme: string;
    switchTo: string;
    request: string;
  };
  navItems: ReadonlyArray<NavItem>;
  requestHref: Href;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();

  useEffect(() => {
    const handleResize = () => setMenuOpen(false);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const staticRoutes = useMemo(
    () =>
      [
        "/",
        "/about",
        "/services",
        "/projects",
        "/contact",
        "/request-service",
      ] as const,
    []
  );

  const stripLocale = (p: string) => p.replace(/^\/(fa|en)(?=\/|$)/, "") || "/";
  const isActive = (route: string) => {
    const current = stripLocale(pathname);
    return current === route || current.startsWith(`${route}/`);
  };

  const toggleMenu = () => setMenuOpen((v) => !v);

  const toRouterTarget = (p: string) => {
    const stripped = stripLocale(p);
    if (stripped.startsWith("/projects/")) {
      const id = params?.id ?? stripped.split("/")[2];
      return id
        ? ({ pathname: "/projects/[id]", params: { id: String(id) } } as const)
        : ("/projects" as const);
    }
    return (
      staticRoutes.includes(stripped as any) ? (stripped as any) : "/"
    ) as Href;
  };

  const nextLocale = (loc: string) => (loc === "fa" ? "en" : "fa");
  const toggleLanguage = () => {
    const target = toRouterTarget(pathname);
    router.replace(target as any, { locale: nextLocale(locale) });
  };

  const iconFor = (route: string) => {
    switch (route) {
      case "/":
        return "ri-home-5-line";
      case "/about":
        return "ri-information-line";
      case "/services":
        return "ri-tools-line";
      case "/projects":
        return "ri-folder-3-line";
      case "/contact":
        return "ri-mail-line";
      default:
        return "ri-circle-line";
    }
  };

  const plainFromHref = (href: Href) =>
    typeof href === "string" ? href : (href as any).pathname ?? "";

  const NAV_BG =
    "bg-gradient-to-r from-blue-950/90 via-blue-900/85 to-blue-950/90";

  return (
    <nav
      className={clsx(
        "relative navbar max-w-8xl mx-auto px-4 py-3 text-base-content",
        NAV_BG,
        "backdrop-blur-md border border-white/10",
        menuOpen ? "rounded-t-xl rounded-b-none" : "rounded-xl"
      )}
    >
      <div className="navbar-start flex items-center">
        <Link
          href="/"
          className="flex items-center gap-2 hover:bg-transparent"
          aria-label={brand}
        >
          <Image
            src="/logo.png"
            alt={logoAlt}
            width={60}
            height={60}
            className="object-contain w-[60px] h-[60px]"
            priority
          />
          <span
            className="
              hidden sm:inline font-bold text-lg md:text-xl lg:text-2xl leading-tight
              bg-gradient-to-r from-sky-400 via-blue-400 to-sky-500
              bg-clip-text text-transparent
            "
            style={{
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              backgroundColor: "transparent",
            }}
          >
            {brand}
          </span>
        </Link>
      </div>

      <div className="navbar-center hidden lg:flex items-center">
        <div className="flex items-center gap-2 p-2 bg-transparent">
          {navItems.map((item) => {
            const route = plainFromHref(item.href);
            const active = isActive(route);
            const iconClass = iconFor(route);

            return (
              <Button
                key={String(item.href)}
                href={item.href as any}
                variant="nav_icon"
                ariaLabel={item.name}
              >
                <span
                  className="absolute -top-7 hidden group-hover:flex justify-center items-center
                             h-5 px-2 text-xs rounded-md whitespace-nowrap
                             bg-black/40 text-white dark:bg-white dark:text-black"
                >
                  {item.name}
                </span>

                <i
                  className={clsx(
                    "text-xl",
                    iconClass,
                    active && "text-cyan-400"
                  )}
                  aria-hidden
                />

                {active && (
                  <span
                    aria-hidden
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded bg-cyan-400"
                  />
                )}
                {active && (
                  <span className="sr-only" aria-current="page">
                    (current)
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="navbar-end flex items-center gap-4">
        <div className="lg:hidden">
          <button
            onClick={toggleMenu}
            className="flex flex-col justify-center items-center w-10 h-10 space-y-1 group"
            aria-label={labels.toggleMenu}
          >
            <span
              className={clsx(
                "block h-0.5 w-6 bg-white transition-all duration-500",
                menuOpen ? "rotate-45 translate-y-1.5" : ""
              )}
            />
            <span
              className={clsx(
                "block h-0.5 w-6 bg-white transition-all duration-500",
                menuOpen ? "opacity-0" : ""
              )}
            />
            <span
              className={clsx(
                "block h-0.5 w-6 bg-white transition-all duration-500",
                menuOpen ? "-rotate-45 -translate-y-1.5" : ""
              )}
            />
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="nav_icon"
            onClick={toggleLanguage}
            ariaLabel={labels.switchTo}
          >
            <span
              className="absolute -top-7 hidden group-hover:flex justify-center items-center
                         h-5 px-2 text-xs rounded-md whitespace-nowrap
                         bg-black/40 text-white dark:bg-white dark:text-black"
            >
              {labels.switchTo}
            </span>
            <span className="text-xl leading-none" aria-hidden>
              {locale === "fa" ? "EN" : "🇮🇷"}
            </span>
          </Button>
        </div>

        <div className="hidden xl:block">
          <Button href={requestHref as any} variant="cta_blue">
            {labels.request}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div
          className={clsx(
            "absolute top-full left-0 right-0 z-50 text-white space-y-4",
            "rounded-b-xl px-4 py-6",
            NAV_BG,
            "backdrop-blur-md border-x border-b border-white/10"
          )}
        >
          <div className="w-full">
            <div className="mx-auto w-full max-w-xs sm:max-w-sm space-y-3 text-center">
              {navItems.map((item) => {
                const route = plainFromHref(item.href);
                const active = isActive(route);
                return (
                  <Button
                    key={String(item.href)}
                    href={item.href as any}
                    variant="nav_icon"
                    onClick={() => setMenuOpen(false)}
                    className={clsx(
                      "w-full justify-center",
                      active && "text-cyan-300 font-semibold"
                    )}
                  >
                    <span>{item.name}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Button
            href={requestHref as any}
            variant="cta_blue"
            className="w-full text-center"
            onClick={() => setMenuOpen(false)}
          >
            {labels.request}
          </Button>

          <div className="flex justify-end px-2">
            <Button
              variant="nav_icon"
              onClick={toggleLanguage}
              ariaLabel={labels.switchTo}
            >
              <span
                className="absolute -top-7 hidden group-hover:flex justify-center items-center
                           h-5 px-2 text-xs rounded-md whitespace-nowrap
                           bg-black/40 text-white dark:bg-white dark:text-black"
              >
                {labels.switchTo}
              </span>
              <span className="text-xl leading-none" aria-hidden>
                {locale === "fa" ? "EN" : "🇮🇷"}
              </span>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
