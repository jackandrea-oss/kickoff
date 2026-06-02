"use client";

import SectionCard from "./SectionCard";

interface GongCall {
  subject: string;
  description: string;
  activity_date: string;
  account_name: string;
  top_level_account_name: string;
}

interface AnalysisResult {
  useCases: string[];
  painPoints: string[];
  goals: string[];
  expansionPotential: string[];
}

interface ResultsPanelProps {
  accountName: string;
  calls: GongCall[];
  analysis: AnalysisResult;
}

export default function ResultsPanel({
  accountName,
  calls,
  analysis,
}: ResultsPanelProps) {
  const sections = [
    {
      title: "Use Cases",
      icon: "💡",
      bullets: analysis.useCases,
      accentColor: "indigo",
    },
    {
      title: "Pain Points",
      icon: "⚡",
      bullets: analysis.painPoints,
      accentColor: "amber",
    },
    {
      title: "Goals & Success Metrics",
      icon: "🎯",
      bullets: analysis.goals,
      accentColor: "emerald",
    },
    {
      title: "Expansion Potential",
      icon: "📈",
      bullets: analysis.expansionPotential,
      accentColor: "violet",
    },
  ];

  return (
    <div className="w-full space-y-8">
      {/* Account header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-6 py-4 flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
          {accountName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{accountName}</h2>
          <p className="text-sm text-slate-500">
            Based on {calls.length} Gong call{calls.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* 2x2 grid of section cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sections.map((section) => (
          <SectionCard
            key={section.title}
            title={section.title}
            icon={section.icon}
            bullets={section.bullets}
            accentColor={section.accentColor}
          />
        ))}
      </div>

      {/* Call sources */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wide">
            Call Sources ({calls.length})
          </h3>
        </div>
        <ul className="divide-y divide-slate-50">
          {calls.map((call, i) => (
            <li key={i} className="px-5 py-3 flex items-start gap-4">
              <span className="text-xs text-slate-400 font-mono pt-0.5 flex-shrink-0 w-24">
                {call.activity_date
                  ? new Date(call.activity_date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "—"}
              </span>
              <span className="text-sm text-slate-600 leading-snug">
                {call.subject}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
