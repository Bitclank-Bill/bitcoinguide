import React from "react";
import { GitFork, Check, Lightbulb } from "lucide-react";

const WAYS = [
  { term: "Change something", body: "Code, a fix, docs, a test, art or sound. It counts when your pull request is merged." },
  { term: "Report something", body: "A clear bug report counts when a merged pull request closes your issue, whoever wrote the fix." },
  { term: "Design something", body: "It counts when a maintainer approves your proposal for building, in writing on its issue." },
  { term: "Work with somebody", body: "It counts when their pull request is merged with you credited as co-author." },
  { term: "Report a security problem", body: "Send it privately, the way SECURITY.md describes, never in a public issue. You can ask for credit once it leads to a fix." },
];

const STEPS = [
  {
    title: "Play first, and notice something",
    body: "The best first change is small and comes from playing. For example: \"I got stuck trying to find the arcade. Help me make the directions clearer.\"",
  },
  {
    title: "Check whether you need a yes",
    body: "Bug fixes, corrections to docs, and speed or accessibility fixes need no permission. Anything new on the main island, a new place or game, shared controls, new panel tabs or anything on the server does: open a proposal issue and wait for a maintainer's written yes before building.",
  },
  {
    title: "Fork it and make the change",
    body: "\"Fork\" means \"give me my own copy to work in\". Your AI assistant can do this and write the code. Have it read AGENTS.md and CONTRIBUTING.md first. You answer for the result, so look at it yourself.",
  },
  {
    title: "Open a draft pull request to rock",
    body: "A pull request means \"please consider my change\". Open it as a draft at the first commit, and make sure it targets rock, this project's main branch.",
  },
  {
    title: "Mark it ready when it is finished",
    body: "Run the checks, describe what you did, then choose Ready for review. An automated reviewer called Watchtower usually answers within minutes. Fix what it finds and stay with it: about half of first reviews ask for fixes.",
  },
  {
    title: "A maintainer decides",
    body: "Maintainers play community changes before merging them, and put them on the live island by hand, so a merged change can take a while to appear.",
  },
];

const JARGON = [
  { term: "Repository (repo)", body: "The folder holding all the project's files and their history." },
  { term: "Fork", body: "Your own copy of somebody else's repository." },
  { term: "Branch", body: "A parallel version of the project. This one's main branch is called rock." },
  { term: "Commit", body: "A saved change with a short note attached." },
  { term: "Draft", body: "A pull request that is not finished yet. Reviewers wait until you mark it ready." },
  { term: "Pull request (PR)", body: "A request for your change to be merged into the real project." },
  { term: "Merge", body: "Accepting those changes into the real thing." },
  { term: "Maintainer", body: "A person who reviews changes and approves them." },
  { term: "Checks", body: "Automatic tests that must pass before a change can be merged." },
];

export default function OogaContributing() {
  return (
    <div className="pb-14">
      <h2 className="font-heading text-2xl md:text-3xl font-light text-ink mb-2">
        Become a contributor
      </h2>
      <p className="font-body text-base text-lead leading-relaxed mb-7">
        Making an Ooga lets you play. You become a contributor when something you did makes one of the
        OogaBoogaX projects better. Any one of these is enough, and you do not need to write code.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {WAYS.map((w) => (
          <div key={w.term} className="rounded-sm border border-border bg-white dark:bg-card px-4 py-3">
            <p className="font-body font-semibold text-ink text-sm mb-1">{w.term}</p>
            <p className="font-body text-sm text-lead leading-relaxed">{w.body}</p>
          </div>
        ))}
      </div>

      <p className="font-body text-sm text-lead leading-relaxed mb-10">
        Contributors are listed under Contributing Oogas, and their Ooga lives on the island while they are
        away. Making or restyling your own Ooga, comments, donations and unmerged pull requests do not count
        on their own.
      </p>

      <h3 className="font-heading text-xl md:text-2xl font-light text-ink mb-5">
        Your first change, step by step
      </h3>

      <ol className="space-y-5 mb-10">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex items-start gap-4">
            <span className="flex items-center justify-center h-6 w-6 rounded-full shrink-0 font-mono text-[10px] text-white bg-[#4D7C0F] mt-1">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="font-body font-semibold text-ink text-base mb-1">{step.title}</h3>
              <p className="font-body text-sm text-lead leading-relaxed">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className="font-mono text-[10px] tracking-[0.2em] uppercase text-lead mb-4 flex items-center gap-2">
        <GitFork size={13} className="text-[var(--labs-accent)]" /> The words people will use at you
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {JARGON.map((j) => (
          <div key={j.term} className="rounded-sm border border-border bg-white dark:bg-card px-4 py-3">
            <p className="font-mono text-[11px] text-[var(--labs-accent)] mb-1">{j.term}</p>
            <p className="font-body text-sm text-lead leading-relaxed">{j.body}</p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-sm border border-border bg-white dark:bg-card px-5 py-4">
        <Lightbulb size={16} className="text-[var(--labs-accent)] shrink-0 mt-0.5" />
        <p className="font-body text-sm text-lead leading-relaxed">
          Not ready to change anything? A good bug report is one of the quickest ways in. Say what you did,
          what happened and what you expected, and open it as an issue on GitHub.
        </p>
      </div>

      <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead/50 mt-4 flex items-center gap-1.5">
        <Check size={11} /> New contributors appear after the next merge and the deploy that follows it
      </p>
    </div>
  );
}