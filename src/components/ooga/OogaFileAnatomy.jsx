import React from "react";
import { AlertTriangle } from "lucide-react";

const FIELDS = [
  {
    key: "ooga.json",
    body: "A one-line list that names your character. The island looks for this file to know the repository is meant for it.",
  },
  {
    key: "character.json",
    body: "Your finished Ooga as plain data: shapes, colours, voice lines. A tool writes it (this is called baking). It is never written by hand, and it is the only part the island draws.",
  },
  {
    key: "src/",
    body: "Optional. The source your Ooga was built from, kept so you or your assistant can change it later.",
  },
  {
    key: "Your name",
    body: "Your GitHub username in lower case. You can set a different display name on the island.",
  },
  {
    key: "Your look",
    body: "Male or female build, height, skin, hair and eye colours, beard or bald. Clothes, hats, hair shapes, held items and pets can be custom built.",
  },
  {
    key: "Your voice",
    body: "One line for when somebody pokes you, and one to twenty-four lines to say while standing around. Plain text, 160 characters each at most.",
  },
];

export default function OogaFileAnatomy() {
  return (
    <div className="pb-14">
      <h2 className="font-heading text-2xl md:text-3xl font-light text-ink mb-2">
        What is in your ooga repository
      </h2>
      <p className="font-body text-base text-lead leading-relaxed mb-7">
        Your assistant sets all of this up. Here is what each part is, in plain English.
      </p>

      <div className="rounded-sm border border-border bg-white dark:bg-card divide-y divide-border">
        {FIELDS.map((f) => (
          <div key={f.key} className="flex flex-col sm:flex-row gap-1 sm:gap-5 px-5 py-4">
            <code className="font-mono text-xs text-[var(--labs-accent)] sm:w-40 shrink-0">{f.key}</code>
            <p className="font-body text-sm text-lead leading-relaxed flex-1">{f.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-sm border border-[#65A30D]/25 bg-[#65A30D]/[0.06] px-5 py-4">
        <AlertTriangle size={16} className="text-[var(--labs-accent)] shrink-0 mt-0.5" />
        <p className="font-body text-sm text-lead leading-relaxed">
          The island never runs code from your repository. It checks the finished file and draws it, and if
          something is wrong it keeps your last good version. New animations, sounds and behaviours cannot
          come from a character: those are changes to the game, so ask a maintainer first.
        </p>
      </div>
    </div>
  );
}