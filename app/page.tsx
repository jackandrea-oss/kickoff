"use client";

import { useState } from "react";
import SearchForm from "@/components/SearchForm";
import ResultsPanel from "@/components/ResultsPanel";

interface GongCall {
  subject: string;
  description: string;
  activity_date: string;
  account_name: string;
  top_level_account_name: string;
  organization_type: string;
  industry: string;
}

interface AnalysisResult {
  useCases: string[];
  painPoints: string[];
  goals: string[];
  expansionPotential: string[];
}

type Step = "idle" | "searching" | "analyzing" | "done" | "error";

export default function Home() {
  const [step, setStep] = useState<Step>("idle");
  const [calls, setCalls] = useState<GongCall[]>([]);
  const [accountName, setAccountName] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSearch = async (customerName: string) => {
    setStep("searching");
    setErrorMsg("");
    setCalls([]);
    setAnalysis(null);

    try {
      // Step 1: query warehouse
      const searchRes = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName }),
      });
      const searchData = await searchRes.json();

      if (!searchRes.ok) {
        throw new Error(searchData.error || "Search failed");
      }

      if (!searchData.calls || searchData.calls.length === 0) {
        setErrorMsg(`No Gong calls found for "${customerName}". Try a different spelling or check Salesforce account names.`);
        setStep("error");
        return;
      }

      setCalls(searchData.calls);
      setAccountName(searchData.accountName);

      // Step 2: analyze with Claude
      setStep("analyzing");

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          calls: searchData.calls,
          customerName: searchData.accountName,
        }),
      });
      const analyzeData = await analyzeRes.json();

      if (!analyzeRes.ok) {
        throw new Error(analyzeData.error || "Analysis failed");
      }

      setAnalysis(analyzeData);
      setStep("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-4">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-none">Kickoff</h1>
            <p className="text-sm text-slate-500 mt-0.5">Pre-sale intelligence from Gong</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* Search */}
        <div className="flex flex-col items-center gap-4">
          <SearchForm onSearch={handleSearch} isLoading={step === "searching" || step === "analyzing"} />
          {step === "searching" && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner />
              <span>Searching Gong calls in warehouse…</span>
            </div>
          )}
          {step === "analyzing" && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner />
              <span>Analyzing {calls.length} call{calls.length !== 1 ? "s" : ""} with Claude AI…</span>
            </div>
          )}
        </div>

        {/* Error */}
        {step === "error" && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 text-red-700 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Results */}
        {step === "done" && analysis && (
          <ResultsPanel accountName={accountName} calls={calls} analysis={analysis} />
        )}

        {/* Empty state */}
        {step === "idle" && (
          <div className="text-center py-16 text-slate-400 text-sm">
            Search for a customer to pull their pre-sale Gong call summaries and extract insights for your kickoff deck.
          </div>
        )}
      </main>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}
