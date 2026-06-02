"use client";

import { useState } from "react";

interface SectionCardProps {
  title: string;
  icon: string;
  bullets: string[];
  accentColor: string;
}

export default function SectionCard({
  title,
  icon,
  bullets,
  accentColor,
}: SectionCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = bullets.map((b) => `• ${b}`).join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const accentClasses: Record<string, { border: string; badge: string; icon: string }> = {
    indigo: {
      border: "border-indigo-200",
      badge: "bg-indigo-50 text-indigo-700",
      icon: "bg-indigo-100 text-indigo-600",
    },
    emerald: {
      border: "border-emerald-200",
      badge: "bg-emerald-50 text-emerald-700",
      icon: "bg-emerald-100 text-emerald-600",
    },
    amber: {
      border: "border-amber-200",
      badge: "bg-amber-50 text-amber-700",
      icon: "bg-amber-100 text-amber-600",
    },
    violet: {
      border: "border-violet-200",
      badge: "bg-violet-50 text-violet-700",
      icon: "bg-violet-100 text-violet-600",
    },
  };

  const colors = accentClasses[accentColor] || accentClasses.indigo;

  return (
    <div
      className={`bg-white rounded-xl border-2 ${colors.border} shadow-sm flex flex-col`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span
            className={`w-9 h-9 rounded-lg ${colors.icon} flex items-center justify-center text-lg font-medium`}
          >
            {icon}
          </span>
          <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
        </div>
        <button
          onClick={handleCopy}
          className={`text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-150 ${
            copied
              ? "bg-green-100 text-green-700"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Bullets */}
      <ul className="flex-1 p-5 space-y-2.5">
        {bullets.map((bullet, i) => (
          <li key={i} className="flex gap-2.5 text-sm text-slate-700">
            <span className={`mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full ${colors.badge.split(" ")[0].replace("bg-", "bg-")} self-start mt-1.5`}
              style={{ backgroundColor: "currentColor" }}
            />
            <span className="leading-relaxed">{bullet}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
