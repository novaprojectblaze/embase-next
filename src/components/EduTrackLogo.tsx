import React from "react";

interface EduTrackLogoProps {
  subtitle?: string;
  compact?: boolean;
  darkText?: boolean;
}

export function EduTrackLogo({
  subtitle = "Academic Portal",
  compact = false,
  darkText = false,
}: EduTrackLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-slate-900 shadow-md ring-1 ring-white/25">
        <svg
          viewBox="0 0 32 32"
          className="h-6 w-6 text-white"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 5L4 11L16 17L28 11L16 5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M9 14.5V21.5C9 23.8 12.1 26 16 26C19.9 26 23 23.8 23 21.5V14.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M28 11V19"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-base font-extrabold tracking-tight ${
              darkText ? "text-slate-900" : "text-white"
            }`}
          >
            Edu<span className="text-indigo-400">Track</span>
          </div>
          <div
            className={`text-[11px] font-medium ${
              darkText ? "text-slate-500" : "text-indigo-200/85"
            }`}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
}
