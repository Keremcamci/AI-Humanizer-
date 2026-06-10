"use client";

import { useState, useRef, useCallback } from "react";

const MAX_CHARS = 10000;

type Tab = "split" | "before" | "after";

function WordCount({ text }: { text: string }) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  return (
    <span className="text-xs text-zinc-500">
      {words} words · {chars.toLocaleString()} chars
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      disabled={!text}
      title="Copy to clipboard"
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150
        ${
          copied
            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
            : text
            ? "bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-zinc-700 hover:text-white"
            : "bg-zinc-900 text-zinc-600 border border-zinc-800 cursor-not-allowed"
        }`}
    >
      {copied ? (
        <>
          <CheckIcon />
          Copied
        </>
      ) : (
        <>
          <CopyIcon />
          Copy
        </>
      )}
    </button>
  );
}

function CopyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("split");
  const [hasResult, setHasResult] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleHumanize = useCallback(async () => {
    if (!inputText.trim() || isLoading) return;

    abortRef.current = new AbortController();
    setIsLoading(true);
    setError("");
    setOutputText("");

    try {
      const res = await fetch("/api/humanize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
        signal: abortRef.current.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setOutputText(data.result);
      setHasResult(true);
      if (activeTab === "split") setActiveTab("split");
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError("Network error. Please check your connection and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isLoading, activeTab]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleHumanize();
    }
  };

  const handleClear = () => {
    setInputText("");
    setOutputText("");
    setError("");
    setHasResult(false);
    setActiveTab("split");
  };

  const charsLeft = MAX_CHARS - inputText.length;
  const isOverLimit = inputText.length > MAX_CHARS;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800/60 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <SparkleIcon />
            </div>
            <span className="font-semibold text-base tracking-tight">
              HumanizeAI
            </span>
          </div>
          <span className="text-xs text-zinc-500 hidden sm:block">
            Supports Turkish &amp; English
          </span>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-6xl mx-auto w-full px-6 pt-10 pb-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            Make AI text sound{" "}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              human
            </span>
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto">
            Rewrite AI-generated content to bypass detectors like GPTZero and
            Turnitin — without changing the meaning.
          </p>
        </div>

        {/* View Tabs — only shown after result */}
        {hasResult && (
          <div className="flex gap-1 mb-4 bg-zinc-900 rounded-lg p-1 w-fit">
            {(["split", "before", "after"] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-xs font-medium capitalize transition-all duration-150 ${
                  activeTab === tab
                    ? "bg-zinc-700 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab === "split" ? "Side by Side" : tab === "before" ? "Original" : "Humanized"}
              </button>
            ))}
          </div>
        )}

        {/* Editor Area */}
        {activeTab === "split" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Input Panel */}
            <Panel
              label="Original Text"
              badge={null}
              actions={
                <div className="flex items-center gap-2">
                  <WordCount text={inputText} />
                  {inputText && (
                    <button
                      onClick={handleClear}
                      className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
              }
            >
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Paste your AI-generated text here…"
                className="w-full h-full min-h-[320px] bg-transparent text-zinc-200 placeholder:text-zinc-600 text-sm leading-relaxed scrollbar-thin focus:outline-none"
                maxLength={MAX_CHARS + 100}
                spellCheck={false}
              />
              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
                <span
                  className={`text-xs ${
                    isOverLimit ? "text-red-400" : "text-zinc-600"
                  }`}
                >
                  {charsLeft.toLocaleString()} chars remaining
                </span>
                <span className="text-xs text-zinc-600">
                  ⌘↵ to humanize
                </span>
              </div>
            </Panel>

            {/* Output Panel */}
            <Panel
              label="Humanized Text"
              badge={
                hasResult ? (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    Ready
                  </span>
                ) : null
              }
              actions={
                <div className="flex items-center gap-2">
                  {outputText && <WordCount text={outputText} />}
                  <CopyButton text={outputText} />
                </div>
              }
            >
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[320px] gap-3">
                  <LoadingSpinner />
                  <p className="text-xs text-zinc-500">Humanizing…</p>
                </div>
              ) : error ? (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 m-1">
                  <span className="text-red-400 text-xs leading-relaxed">{error}</span>
                </div>
              ) : outputText ? (
                <p className="text-zinc-200 text-sm leading-relaxed whitespace-pre-wrap scrollbar-thin h-full min-h-[320px] overflow-y-auto">
                  {outputText}
                </p>
              ) : (
                <div className="flex flex-col items-center justify-center h-full min-h-[320px] gap-2 text-zinc-600">
                  <SparkleIcon />
                  <p className="text-xs">Humanized output will appear here</p>
                </div>
              )}
            </Panel>
          </div>
        )}

        {activeTab === "before" && (
          <div className="max-w-3xl mx-auto">
            <Panel
              label="Original Text"
              badge={null}
              actions={
                <div className="flex items-center gap-2">
                  <WordCount text={inputText} />
                  {inputText && (
                    <button
                      onClick={handleClear}
                      className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
              }
            >
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Paste your AI-generated text here…"
                className="w-full h-full min-h-[420px] bg-transparent text-zinc-200 placeholder:text-zinc-600 text-sm leading-relaxed scrollbar-thin focus:outline-none"
                spellCheck={false}
              />
            </Panel>
          </div>
        )}

        {activeTab === "after" && (
          <div className="max-w-3xl mx-auto">
            <Panel
              label="Humanized Text"
              badge={
                hasResult ? (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    Ready
                  </span>
                ) : null
              }
              actions={
                <div className="flex items-center gap-2">
                  {outputText && <WordCount text={outputText} />}
                  <CopyButton text={outputText} />
                </div>
              }
            >
              {outputText ? (
                <p className="text-zinc-200 text-sm leading-relaxed whitespace-pre-wrap min-h-[420px]">
                  {outputText}
                </p>
              ) : (
                <div className="flex items-center justify-center min-h-[420px] text-zinc-600 text-xs">
                  No output yet
                </div>
              )}
            </Panel>
          </div>
        )}

        {/* CTA Button */}
        <div className="flex justify-center mt-5">
          <button
            onClick={handleHumanize}
            disabled={!inputText.trim() || isLoading || isOverLimit}
            className={`flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm transition-all duration-200
              ${
                !inputText.trim() || isLoading || isOverLimit
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98]"
              }`}
          >
            {isLoading ? (
              <>
                <LoadingSpinner />
                Humanizing…
              </>
            ) : (
              <>
                <SparkleIcon />
                Humanize Text
              </>
            )}
          </button>
        </div>

        {/* Features strip */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-8 text-xs text-zinc-500">
          {[
            "Varies sentence rhythm",
            "Natural contractions",
            "Lexical unpredictability",
            "Preserves meaning",
            "Turkish & English",
          ].map((f) => (
            <span key={f} className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-violet-500/60" />
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800/40 px-6 py-4">
        <div className="max-w-6xl mx-auto text-center text-xs text-zinc-600">
          Powered by Claude · For educational and creative use
        </div>
      </footer>
    </div>
  );
}

function Panel({
  label,
  badge,
  actions,
  children,
}: {
  label: string;
  badge: React.ReactNode;
  actions: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-4 flex flex-col gap-3 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            {label}
          </span>
          {badge}
        </div>
        <div>{actions}</div>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}
