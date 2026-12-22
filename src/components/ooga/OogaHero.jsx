import React from "react";
import { ExternalLink, GitPullRequest, MessageCircle } from "lucide-react";
import OogaCavemanIcon from "@/components/OogaCavemanIcon";
import OogaPalmTreeIcon from "@/components/OogaPalmTreeIcon";
import { OOGA_CHAT } from "@/lib/labs";

export const OOGA_REPO = "https://github.com/OogaBoogaX/oogaboogaland";
export const OOGA_SITE = "https://oogabooga.land";

export default function OogaHero() {
  return (
    <div className="pb-14">
      <div className="flex items-center gap-3 mb-2">
        <OogaCavemanIcon className="h-12 w-12 md:h-14 md:w-14 shrink-0" />
        <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">
          Ooga Booga Land
        </h1>
        <OogaPalmTreeIcon className="h-10 w-10 md:h-12 md:w-12 shrink-0" />
      </div>
      <p className="x-tagline font-heading text-lg text-lead italic mb-3">
        A floating island of caves, cavemen and arcade games. Sign in with GitHub and you have an Ooga of your own.
      </p>
      <div className="x-rule w-12 h-px bg-[var(--labs-accent)]" />

      <div className="mt-6 space-y-4 font-body text-base text-lead leading-relaxed">
        <p>
          Ooga Booga Land is a free 3D island you explore in your browser. Its cliff caves hold real
          projects, its arcade holds games, and the weather is the live Bitcoin mempool. It is built in
          plain JavaScript by the OogaBoogaX community, with no frameworks and no dependencies.
        </p>
        <p>
          Your caveman is called an Ooga, and anyone with a free GitHub account can have one: sign in and
          play. Want it to look like you? An AI coding assistant can build a custom one while you describe
          it, no coding needed. Oogas whose owners helped improve the project live on the island even when
          those people are away.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-7">
        <a
          href={OOGA_SITE}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase px-5 py-3 rounded-sm border border-[var(--labs-accent)] text-[var(--labs-accent)] hover:bg-[#4D7C0F] hover:text-white transition-colors duration-300"
        >
          Visit the island <ExternalLink size={13} />
        </a>
        <a
          href={OOGA_CHAT}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase px-5 py-3 rounded-sm border border-[var(--labs-accent)] text-[var(--labs-accent)] hover:bg-[#4D7C0F] hover:text-white transition-colors duration-300"
        >
          <MessageCircle size={14} /> Ooga Chat
        </a>
        <a
          href={OOGA_REPO}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase px-5 py-3 rounded-sm border border-border text-lead hover:text-ink hover:border-[var(--labs-accent)] transition-colors duration-300"
        >
          <GitPullRequest size={14} /> GitHub repository
        </a>
      </div>

      <p className="font-body text-sm text-lead leading-relaxed mt-4">
        Ooga Chat is the island's live voice chat as an app of its own, made for phones. Sign in to listen,
        and ask the host if you'd like to speak.
      </p>

      <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead/50 mt-4 flex items-center gap-1.5">
        <ExternalLink size={11} /> Third-party sites & repository — open in a new window
      </p>
    </div>
  );
}