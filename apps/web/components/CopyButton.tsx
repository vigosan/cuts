"use client";

import { useState } from "react";

export function CopyButton({ text, label, done, testid }: { text: string; label: string; done: string; testid: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      data-testid={testid}
      aria-label={copied ? done : label}
      title={copied ? done : label}
      onClick={copy}
      className="inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-md align-middle text-gray-500 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-100 hover:text-gray-900 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 dark:text-gray-400 dark:hover:bg-neutral-800 dark:hover:text-gray-100"
    >
      <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {copied ? <path d="M5 12.5l4.5 4.5L19 7" /> : <path d="M9 9h10v10H9zM5 15V5h10" />}
      </svg>
      <span aria-live="polite" className="sr-only">
        {copied ? done : ""}
      </span>
    </button>
  );
}
