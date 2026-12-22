import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

// The official prompt, word for word, from the top of docs/make-your-ooga.md in the OBL repository.
const AI_PROMPT = `Make me an Ooga for https://oogabooga.land using the guide at https://raw.githubusercontent.com/OogaBoogaX/oogaboogaland/rock/docs/make-your-ooga.md and ask one simple question at a time. If you can't read the guide, tell me and help me plan my look only. Wait for my approval before creating anything.`;

export default function OogaPromptCard() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(AI_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-6 rounded-sm border border-border bg-white dark:bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-lead">
          The prompt to paste
        </span>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase px-2.5 py-1.5 rounded-sm border border-border text-lead hover:text-ink hover:border-[var(--labs-accent)] transition-colors duration-300"
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="px-5 py-4 overflow-x-auto font-mono text-[11px] leading-relaxed text-lead whitespace-pre-wrap break-words">
        {AI_PROMPT}
      </pre>
      <p className="px-5 pb-4 font-body text-xs text-lead/70 leading-relaxed">
        This is the project's own prompt. It points the assistant at the live guide, so it always follows
        the current rules. Never give an assistant your password or a login code: you type those on GitHub
        yourself.
      </p>
    </div>
  );
}