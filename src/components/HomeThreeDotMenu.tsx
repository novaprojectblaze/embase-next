"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface MenuOption {
  label: string;
  description: string;
  href: string;
  accent?: "primary" | "default";
}

const MENU_OPTIONS: MenuOption[] = [
  {
    label: "Sign In",
    description: "Access your EduTrack account",
    href: "/login",
    accent: "primary",
  },
  {
    label: "Create Account",
    description: "Enroll with 1st–4th year details",
    href: "/login?mode=signup",
    accent: "default",
  },
  {
    label: "Explore Modules",
    description: "Jump to campus highlights",
    href: "#campus-modules",
    accent: "default",
  },
];

export function HomeThreeDotMenu() {
  const [open, setOpen] = useState(false);
  const [selectedHref, setSelectedHref] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative z-40 pointer-events-auto">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open navigation options"
        onClick={() => setOpen((prev) => !prev)}
        className="edutrack-tactile group flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-white shadow-lg backdrop-blur-md hover:border-indigo-300/60 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
      >
        <span className="flex flex-col items-center justify-center gap-[3.5px]">
          <span
            className={`h-1.5 w-1.5 rounded-full bg-current transition-transform duration-300 ${
              open ? "translate-y-[5px] scale-110 text-indigo-200" : ""
            }`}
          />
          <span
            className={`h-1.5 w-1.5 rounded-full bg-current transition-opacity duration-200 ${
              open ? "opacity-40" : "opacity-100"
            }`}
          />
          <span
            className={`h-1.5 w-1.5 rounded-full bg-current transition-transform duration-300 ${
              open ? "-translate-y-[5px] scale-110 text-indigo-200" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Main page options"
          className="edutrack-menu-panel absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 p-2 text-white shadow-2xl ring-1 ring-indigo-400/25 backdrop-blur-md"
        >
          <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-300/80">
            EduTrack Menu
          </div>

          <div className="space-y-1">
            {MENU_OPTIONS.map((option) => {
              const isSelected = selectedHref === option.href;
              return (
                <Link
                  key={option.label}
                  role="menuitem"
                  href={option.href}
                  onClick={() => {
                    setSelectedHref(option.href);
                    setOpen(false);
                  }}
                  className={`edutrack-menu-item edutrack-tactile group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${
                    option.accent === "primary"
                      ? "bg-indigo-600/90 text-white hover:bg-indigo-500 shadow-md shadow-indigo-950/50"
                      : "text-slate-100 hover:bg-white/10"
                  } ${isSelected ? "ring-2 ring-indigo-300" : ""}`}
                >
                  <div>
                    <div className="text-sm font-bold tracking-tight">{option.label}</div>
                    <div
                      className={`text-xs ${
                        option.accent === "primary" ? "text-indigo-100/90" : "text-slate-400"
                      }`}
                    >
                      {option.description}
                    </div>
                  </div>
                  <span className="text-sm font-semibold opacity-70 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
