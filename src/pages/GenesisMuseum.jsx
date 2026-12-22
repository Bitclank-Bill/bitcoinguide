import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { MuseumIcon } from "@/components/icons/sections";
import ExhibitTree from "@/components/museum/ExhibitTree";
import { MUSEUM_IMAGE, MUSEUM_WALK } from "@/lib/labs";
import museum from "@/content/museum.json";

const enterClass =
  "inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase px-5 py-3 rounded-sm border border-[var(--page-accent)] text-[var(--page-accent)] hover:bg-[var(--page-accent)] hover:text-parchment transition-colors duration-300";

// The way into the walk-through museum. The walk is a page of its own (public/genesis-museum/walk), so these are plain links:
// nothing of the 3D room loads until one is opened.
export default function GenesisMuseum() {
  useEffect(() => {
    const before = document.title;
    document.title = "Genesis Museum · Bitcoin Guide";
    return () => { document.title = before; };
  }, []);

  return (
    <div className="x-page min-h-screen bg-parchment">
      <Navbar />
      <section className="relative pt-36 pb-20 md:pt-36">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-3 mb-2">
            <MuseumIcon className="h-12 w-12 md:h-14 md:w-14 text-[var(--page-accent)]" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">Genesis Museum</h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">The road to Bitcoin, 1974 to 2009.</p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)]" />

          <a href={MUSEUM_WALK} aria-label="Enter the Genesis Museum" className="group mt-7 block overflow-hidden rounded-lg border border-border hover:border-[var(--page-accent)] transition-colors duration-300">
            <img src={MUSEUM_IMAGE} alt="Inside the Genesis Museum: exhibits on plinths round a dark glass floor with a glowing map of the world" width="1600" height="900" className="block w-full aspect-video object-cover" />
          </a>

          <div className="mt-6 space-y-4 font-body text-base text-lead leading-relaxed max-w-prose">
            <p>
              Bitcoin did not come from nowhere. It joined up thirty-four years of ideas: public keys, hash trees,
              digital cash that failed, and proof of work. The Genesis Museum is a 3D room where you walk past them in
              order, from the first Internet protocol to the first block.
            </p>
            <p>
              Go up to any exhibit to read its story and sources, or press WATCH for a short show of how it works. A
              voice can read it to you.
            </p>
          </div>

          <div className="mt-7"><a href={MUSEUM_WALK} className={enterClass}>Enter the museum <ArrowRight size={13} /></a></div>
          <p className="font-body text-sm text-lead mt-3">Free, with no account. It runs in your browser, on a computer or a phone.</p>

          <h2 className="x-h2 font-heading text-2xl text-ink mt-14 mb-2">The collection</h2>
          <p className="font-body text-sm text-lead leading-relaxed mb-5 max-w-prose">Everything in the room, in date order, with the museum&apos;s own words and sources.</p>
          <ExhibitTree eras={museum.eras} />

          <p className="font-body text-sm text-lead leading-relaxed mt-12 max-w-prose">
            Bitclank Bill&apos;s Genesis Museum is also a room in{" "}
            <Link to="/oogabooga-land" className="text-[var(--page-accent)] hover:underline">Ooga Booga Land</Link>, the free 3D
            island where you can visit it with other people. This copy runs on the island&apos;s{" "}
            <a href="https://github.com/OogaBoogaX/oogaboogaland" target="_blank" rel="noopener noreferrer" className="text-[var(--page-accent)] hover:underline">open code <ExternalLink size={11} className="inline" /></a>.
          </p>
        </div>
      </section>
      <FooterSection />
    </div>
  );
}
