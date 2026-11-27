import React from "react";

const Logo = ({ dark = false, size = "md" }) => {
  const iconSize = size === "sm" ? "w-7 h-7" : "w-8 h-8";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <rect x="13" y="20" width="26" height="24" rx="5" fill="#FFFFFF" />
        <path
          d="M41 27.5L51.5 21.5C52.6 20.85 54 21.65 54 22.95V41.05C54 42.35 52.6 43.15 51.5 42.5L41 36.5V27.5Z"
          fill="#FFFFFF"
        />
        <circle cx="26" cy="32" r="4.5" fill="#2563EB" />
      </svg>
      <span
        className={`${textSize} font-bold tracking-tight ${
          dark ? "text-white" : "text-slate-900"
        }`}
      >
        Alo<span className="text-blue-600">Team</span>
      </span>
    </div>
  );
};

export default Logo;
