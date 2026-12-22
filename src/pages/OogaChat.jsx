import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { Image } from "@/components/ui/image";
import { OOGA_CHAT, OOGA_CHAT_ICON } from "@/lib/labs";

// From ooga.chat's own sign-in page and the project's docs/ooga-chat-*.md, read 22 Dec 2026.
const ROLES = [
  { who: "Listen", text: "Anyone who signs in, with a GitHub or an X account." },
  { who: "Speak", text: "Join a chat and ask. The host or a co-host lets you on stage." },
  { who: "Host", text: "Approved hosts start chats with their GitHub account, and can bring in up to three co-hosts." },
];

const STEPS = [
  { lead: "Open ooga.chat.", text: "It is made for phones and works on a computer too." },
  { lead: "Sign in with GitHub or X.", text: "You arrive as a listener, with your microphone off." },
  { lead: "Pick a chat and join.", text: "You hear the voices, see who is there, and can type in the room's text chat." },
  { lead: "Ask to speak if you want to.", text: "Your microphone stays off until you are let on stage." },
];

export default function OogaChat() {
  useEffect(() => {
    const before = document.title;
    document.title = "Ooga Chat · Bitcoin Guide";
    return () => { document.title = before; };
  }, []);

  return (
    <div className="x-page min-h-screen bg-parchment">
      <Navbar />
      <section className="relative pt-36 pb-20 md:pt-36">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-3xl mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-3 mb-2">
            <Image src={OOGA_CHAT_ICON} alt="" className="h-12 w-12 md:h-14 md:w-14 shrink-0 rounded-lg" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">Ooga Chat</h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">Voice chats from Ooga Booga Land, on your phone.</p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)]" />

          <div className="mt-6 space-y-4 font-body text-base text-lead leading-relaxed">
            <p>
              Ooga Chat is the island&apos;s live voice chat as an app of its own. You can listen in and join the
              conversation without loading the 3D island. People on the island and people in the app are in the same chats.
            </p>
            <p>It is made by the OogaBoogaX community, the people behind Ooga Booga Land and EntropyLab.</p>
          </div>

          <a
            href={OOGA_CHAT}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase px-5 py-3 rounded-sm border border-[var(--page-accent)] text-[var(--page-accent)] hover:bg-[var(--page-accent)] hover:text-parchment transition-colors duration-300"
          >
            Open ooga.chat <ExternalLink size={13} />
          </a>
          <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead/70 mt-3">Third-party site, opens in a new window</p>

          <h2 className="x-h2 font-heading text-2xl text-ink mt-14 mb-5">Who can do what</h2>
          <dl className="border-t border-border">
            {ROLES.map((r) => (
              <div key={r.who} className="grid sm:grid-cols-[7rem_1fr] gap-x-6 gap-y-1 py-4 border-b border-border">
                <dt className="font-body font-semibold text-ink">{r.who}</dt>
                <dd className="font-body text-base text-lead leading-relaxed">{r.text}</dd>
              </div>
            ))}
          </dl>

          <h2 className="x-h2 font-heading text-2xl text-ink mt-14 mb-5">How to join</h2>
          <ol className="space-y-5">
            {STEPS.map((s, i) => (
              <li key={s.lead} className="flex gap-4">
                <span className="font-mono text-[var(--page-accent)]">{i + 1}</span>
                <p className="font-body text-base text-lead leading-relaxed">
                  <span className="font-semibold text-ink">{s.lead}</span> {s.text}
                </p>
              </li>
            ))}
          </ol>
          <p className="font-body text-base text-lead leading-relaxed mt-8">
            To keep it on your home screen, open the menu and choose Install Ooga Chat.
          </p>

          <Link to="/oogabooga-land" className="mt-12 inline-flex items-center gap-2 font-body text-ink underline underline-offset-4 decoration-border hover:decoration-[var(--page-accent)]">
            More about Ooga Booga Land <ArrowRight size={14} />
          </Link>
        </div>
      </section>
      <FooterSection />
    </div>
  );
}
