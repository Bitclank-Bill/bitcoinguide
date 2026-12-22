import React from "react";
import { Sparkles, LogIn, Bot, Eye, Github, Info } from "lucide-react";
import OogaPromptCard from "@/components/ooga/OogaPromptCard";

const STEPS = [
  {
    icon: LogIn,
    title: "Get your first Ooga: just sign in",
    body: "Open oogabooga.land and choose Sign in with GitHub. You get a ready-made Ooga straight away, named after your GitHub username. No file, no pull request, no waiting. If that is all you want, you are done.",
    link: { label: "Open the island", href: "https://oogabooga.land" },
  },
  {
    icon: Bot,
    title: "Want your own look? Open an AI coding assistant",
    body: "Use one that can search the web and work on your computer, such as Claude Code or Codex. An ordinary chat window can help you plan the look, but it cannot build it. Start in an empty folder and paste the prompt below.",
  },
  {
    icon: Sparkles,
    title: "Describe your caveman",
    body: "The assistant reads the official guide and asks one simple question at a time: build, colours, clothes, hair, what it holds, what it says, and whether it has a pet. A photo helps but is optional, and \"you pick\" is a fine answer.",
  },
  {
    icon: Eye,
    title: "Look at it in the character studio",
    body: "The assistant opens the game's own studio on your computer and shows you pictures after every round. Ask for changes until you are happy. Nothing is public until you say so.",
    link: { label: "Try the studio on the island", href: "https://oogabooga.land/?scene=studio" },
  },
  {
    icon: Github,
    title: "Publish it to your own repository",
    body: "Your finished Ooga goes into a public GitHub repository of your own, named ooga. Sign in on the island and your look appears within about a minute. Later changes go to the same repository, with no pull request and nobody to wait for.",
  },
];

export default function OogaMakeCharacter() {
  return (
    <div className="pb-14">
      <h2 className="font-heading text-2xl md:text-3xl font-light text-ink mb-2">
        Make your own Ooga with AI
      </h2>
      <p className="font-body text-base text-lead leading-relaxed mb-7">
        You talk, the assistant does the technical work, and you approve every step before anything is
        shared.
      </p>

      <ol className="space-y-5">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex items-start gap-4">
            <span
              className="flex items-center justify-center h-9 w-9 rounded-full shrink-0 font-mono text-xs"
              style={{ background: "rgba(101,163,13,0.10)", color: "var(--labs-accent)" }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="font-body font-semibold text-ink text-base mb-1 flex items-center gap-2">
                <step.icon size={15} className="text-[var(--labs-accent)]" strokeWidth={1.8} />
                {step.title}
              </h3>
              <p className="font-body text-sm text-lead leading-relaxed">{step.body}</p>
              {step.link && (
                <a
                  href={step.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 font-mono text-[10px] tracking-[0.15em] uppercase text-[var(--labs-accent)] hover:underline"
                >
                  {step.link.label} →
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>

      <OogaPromptCard />

      <div className="mt-5 flex items-start gap-3 rounded-sm border border-[#65A30D]/25 bg-[#65A30D]/[0.06] px-5 py-4">
        <Info size={16} className="text-[var(--labs-accent)] shrink-0 mt-0.5" />
        <p className="font-body text-sm text-lead leading-relaxed">
          Followed an older version of this guide? You no longer send a character file to the island in a
          pull request. New Oogas live in their owner's own repository. Characters that were already in the
          island's cast before the change can keep updating the old way or move to a repository of their own.
        </p>
      </div>
    </div>
  );
}