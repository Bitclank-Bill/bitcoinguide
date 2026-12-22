import React from "react";
import { ShieldAlert, ExternalLink, FileText } from "lucide-react";

const RULES = [
  {
    title: "Your Ooga has to be yours",
    body: "It lives on your own GitHub account under your own username. You cannot change someone else's, or use a real person's likeness, voice or music without their permission.",
  },
  {
    title: "Assume everything is public forever",
    body: "Your ooga repository is public. Do not put reference photos, real names, emails, addresses, passwords or keys in it.",
  },
  {
    title: "Everything merged is public domain",
    body: "Work merged into the game is given away under The Ooga Booga License. Only submit what you made yourself or are licensed to share that way.",
  },
  {
    title: "Plain JavaScript only",
    body: "For changes to the game: no frameworks, npm packages, TypeScript, bundlers, external scripts or fonts, and no tracking of visitors.",
  },
  {
    title: "One change, one pull request",
    body: "Keep it small, update the one you have instead of opening another, and leave other people's work alone. If a proposal is closed, do not rebuild it.",
  },
  {
    title: "No promotion, and keep it friendly",
    body: "Do not advertise products or projects unless a maintainer has allowed it. Players can report an Ooga, and the team can remove it.",
  },
];

const LINKS = [
  {
    title: "make-your-ooga.md",
    body: "The official guide to making an Ooga, from first idea to published.",
    href: "https://github.com/OogaBoogaX/oogaboogaland/blob/rock/docs/make-your-ooga.md",
  },
  {
    title: "CONTRIBUTING.md",
    body: "Who counts as a contributor, what needs a yes first, and what is not wanted.",
    href: "https://github.com/OogaBoogaX/oogaboogaland/blob/rock/CONTRIBUTING.md",
  },
  {
    title: "pull-requests.md",
    body: "How a change moves from issue to the live island.",
    href: "https://github.com/OogaBoogaX/oogaboogaland/blob/rock/docs/pull-requests.md",
  },
  {
    title: "character-repos.md",
    body: "How your own ooga repository works, pets and wardrobe included.",
    href: "https://github.com/OogaBoogaX/oogaboogaland/blob/rock/docs/character-repos.md",
  },
  {
    title: "AGENTS.md",
    body: "The project's ground rules, for people and for AI agents.",
    href: "https://github.com/OogaBoogaX/oogaboogaland/blob/rock/AGENTS.md",
  },
  {
    title: "The repository",
    body: "Source, issues and every open pull request.",
    href: "https://github.com/OogaBoogaX/oogaboogaland",
  },
];

export default function OogaRules() {
  return (
    <div>
      <h2 className="font-heading text-2xl md:text-3xl font-light text-ink mb-2">
        Before you share anything
      </h2>
      <p className="font-body text-base text-lead leading-relaxed mb-7">
        Six rules that keep you out of trouble.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {RULES.map((r) => (
          <div key={r.title} className="rounded-sm border border-border bg-white dark:bg-card px-4 py-4">
            <p className="font-body font-semibold text-ink text-sm mb-1 flex items-start gap-2">
              <ShieldAlert size={14} className="text-[var(--labs-accent)] shrink-0 mt-0.5" />
              {r.title}
            </p>
            <p className="font-body text-sm text-lead leading-relaxed">{r.body}</p>
          </div>
        ))}
      </div>

      <h3 className="font-mono text-[10px] tracking-[0.2em] uppercase text-lead mt-10 mb-4 flex items-center gap-2">
        <FileText size={13} className="text-[var(--labs-accent)]" /> Read next
      </h3>

      <div className="border-t border-border">
        {LINKS.map((l) => (
          <a
            key={l.title}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 py-3.5 border-b border-border hover:border-[var(--labs-accent)] transition-colors duration-300"
          >
            <span className="min-w-0">
              <span className="block font-body text-sm text-ink group-hover:text-[var(--labs-accent)] transition-colors duration-300">
                {l.title}
              </span>
              <span className="block font-body text-xs text-lead/70 mt-0.5">{l.body}</span>
            </span>
            <ExternalLink
              size={13}
              className="text-lead/40 group-hover:text-[var(--labs-accent)] shrink-0 mt-1 transition-colors duration-300"
            />
          </a>
        ))}
      </div>

      <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead/50 mt-4">
        All links open an external site · Checked against the project on 22 December 2026
      </p>
    </div>
  );
}