
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";

import { ThemeToggle } from "./theme-toggle";

const navigation = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "How it works",
    href: "/#how-it-works",
  },
  {
    label: "Methodology",
    href: "/#methodology",
  },
  {
    label: "FAQ",
    href: "/#faq",
  },
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  function closeMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header
      className="
        sticky top-0 z-50 w-full
        border-b border-border
        bg-background/85 backdrop-blur-xl
      "
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          closeMenu();
        }
      }}
    >
      <div className="container-app">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* Brand */}
          <Link
            href="/"
            onClick={closeMenu}
            aria-label="Meterwise home"
            className="flex shrink-0 items-center gap-2.5"
          >
            <div
              className="
                flex size-9 items-center justify-center
                rounded-lg bg-primary
                text-primary-foreground
              "
            >
              <Activity
                className="size-5"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </div>

            <span className="text-xl font-bold tracking-tight">
              meterwise
              <span className="text-primary">.</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="
                  text-sm font-medium
                  text-muted-foreground
                  transition-colors
                  hover:text-foreground
                "
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            <Link
              href="/optimizer"
              className="
                hidden h-10 items-center gap-2
                rounded-lg bg-primary px-4
                text-sm font-semibold
                text-primary-foreground
                transition-colors
                hover:bg-primary/90 sm:inline-flex
              "
            >
              Optimize costs

              <ArrowUpRight
                className="size-4"
                aria-hidden="true"
              />
            </Link>

            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() =>
                setMobileMenuOpen((previous) => !previous)
              }
              className="
                inline-flex size-10 items-center
                justify-center rounded-lg
                border border-border
                text-muted-foreground
                hover:bg-accent
                hover:text-accent-foreground
                lg:hidden
              "
            >
              {mobileMenuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!mobileMenuOpen}
        className="border-t border-border bg-background lg:hidden"
      >
        <div className="container-app flex flex-col gap-1 py-4">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className="
                rounded-lg px-3 py-3
                text-sm font-medium
                text-muted-foreground
                transition-colors
                hover:bg-accent
                hover:text-accent-foreground
              "
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/optimizer"
            onClick={closeMenu}
            className="
              mt-3 inline-flex h-11 items-center
              justify-center gap-2 rounded-lg
              bg-primary px-4 text-sm font-semibold
              text-primary-foreground
              hover:bg-primary/90
            "
          >
            Optimize costs

            <ArrowUpRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        </div>
      </nav>
    </header>
  );
}
