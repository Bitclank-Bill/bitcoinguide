import React from "react";
import { Link } from "react-router-dom";
import LiteratureCard from "@/components/LiteratureCard";
import ReadingListLink from "@/components/resources/ReadingListLink";

export const essays = [
  {
    title: "Evolution of Money",
    icon: "/assets/images/efe742dd7_Moneys.png",
    accent: "#F97316",
    url: "/guides/Understanding_Money.pdf",
    description: "Trace the lineage of money from Rai stones and cowrie shells to gold, fiat, and Bitcoin. Understanding what came before is the foundation of understanding what comes next.",
  },
  {
    title: "Game Theory",
    icon: "/assets/images/f66b036e3_Gametheory.png",
    accent: "#FF2D95",
    url: "/guides/GameTheory.pdf",
    description: "How rational actors in adversarial environments inevitably converge on the hardest money available — and why Bitcoin's incentive structure is unbreakable.",
  },
  {
    title: "Gresham's Law",
    icon: "/assets/images/16766f4bd_Greshamslaw.png",
    accent: "#9CA3AF",
    url: "/guides/GreshamsLaw.pdf",
    description: "Bad money drives out good — when legal tender laws force acceptance of debased currency, people hoard the superior money. Bitcoin inverts this dynamic.",
  },
  {
    title: "Low Time Preference",
    icon: "/assets/images/79ac2fd82_Lowtimepreferene.png",
    accent: "#FACC15",
    url: "/guides/LowTimePreference.pdf",
    description: "The civilizational importance of delayed gratification. Sound money rewards patience; fiat money punishes it. This text reframes your relationship with time.",
  },
  {
    title: "Innovations: Zero to One",
    icon: "/assets/images/a9b5387db_Innovations.png",
    accent: "#14B8A6",
    url: "/guides/Innovations.pdf",
    description: "Bitcoin as a true zero-to-one innovation — not an incremental improvement but a category creation. How sound money fuels the greatest breakthroughs in human history.",
  },
  {
    title: "Value",
    icon: "/assets/images/89b0043aa_value.png",
    accent: "#FF6FB5",
    url: "/guides/Value.pdf",
    description: "Energy, nodes, mining, and scarcity — a deep examination of what makes Bitcoin valuable as sound money and how it embodies the purest form of stored human energy.",
  },
  {
    title: "Liminal State of Fiat",
    icon: "/assets/images/1c090c010_Liminalstate.png",
    accent: "#10B981",
    url: "/guides/LiminalState.pdf",
    description: "Fiat currency traps us in a state of transition — neither here nor there. This text maps the existential disorientation of living within an abstract monetary paradigm.",
  },
  {
    title: "Cognitive Dissonance",
    icon: "/assets/images/90ad8dd2b_cognitivedissonance.png",
    accent: "#9F1239",
    url: "/guides/CognitiveDissonance.pdf",
    description: "Why intelligent people reject Bitcoin — the psychological barriers to accepting a paradigm shift, and the internal enemy that keeps us trapped in the fiat system.",
  },
  {
    title: "Monetary Abuse",
    icon: "/assets/images/36dbbfe62_monetaryabuse.png",
    accent: "#CC5500",
    url: "/guides/MonetaryAbuse.pdf",
    description: "The striking parallels between centralized banking and narcissistic abuse — control through scarcity, gaslighting through inflation, and the erosion of individual autonomy.",
  },
  {
    title: "Human Nature",
    icon: "/assets/images/b1e0599c1_humannature.png",
    accent: "#34D399",
    url: "/guides/HumanNature.pdf",
    description: "Bitcoin doesn't aim to change human nature — it designs for it. Aligning incentives toward fairness and sustainability without requiring anyone to become less human.",
  },
  {
    title: "Intuition",
    icon: "/assets/images/da2e0827a_intuition.png",
    accent: "#0891B2",
    url: "/guides/Intuition.pdf",
    description: "The problem is deeply intuitive once you grasp it — and if you don't, it's because you haven't tried. Building a first-principles understanding of money and freedom.",
  },
  {
    title: "Conclusion",
    icon: "/assets/images/dda3bc4e7_conclusion.png",
    accent: "#000000",
    url: "/guides/Conclusion.pdf",
    description: "The synthesis of all preceding texts — bringing together economics, philosophy, and technology into a unified understanding of Bitcoin's transformative potential.",
  },
  {
    title: "Project HODL Mary",
    icon: "/assets/images/09f1d867a_Untitleddesign3.png",
    accent: "#F7931A",
    url: "https://x.com/bitclankbill/status/2073164359233151047",
    externalOnly: true,
    externalLabel: "Read it on X",
    description: "Fiat money is Astrophage, Bitcoin is Taumoeba. Where money came from, how fiat quietly takes from savers, and why the error is assuming you know what money is. A 7-minute read.",
  },
];

export const saifedeanItems = [
  {
    title: "Excerpt from 'The Bitcoin Standard'",
    icon: "/assets/images/1f985c846_IMG_8705.jpeg",
    url: "/media/files/3a59c6d4c_Zero_to_One_Excerpt.pdf",
    description: "Pages 96–104 from Saifedean Ammous's landmark work — exploring how sound money fuelled the zero-to-one innovations of the nineteenth century and the artistic flourishing that came with it.",
  },
  {
    title: "Articles by Saifedean",
    icon: "/assets/images/4f0197467_IMG_8764.webp",
    description: "Two short texts from Saifedean Ammous — the first on how money emerges naturally from the market, the second on why deflation is economic growth, not the enemy we've been told it is.",
    links: [
      { title: "Emergence of Money", url: "/media/files/1d6c01f20_EmergenceofMoney-SaifedeanAmmous.pdf" },
      { title: "Deflation", url: "/media/files/7579e8346_Deflation-SaifedeanAmmous.pdf" },
    ],
  },
];

export const parkerLewisItems = [
  {
    title: "Gradually, Then Suddenly",
    icon: "/assets/images/1a7c67650_IMG_8558.jpeg",
    url: "https://nakamotoinstitute.org/library/gradually-then-suddenly/",
    externalOnly: true,
    externalLabel: "Read it free",
    description: "Parker A. Lewis's 'Gradually, Then Suddenly' is a systematic, chapter-by-chapter framework for understanding Bitcoin as money — why it's different, why it can't be copied, and why it's the only viable alternative to a broken fiat system.",
  },
  {
    title: "Gradually, Then Summary",
    url: "/gradually-then-suddenly-summary",
    description: "A comprehensive summary of 'Gradually, Then Suddenly' — the key arguments and takeaways distilled into an accessible read.",
  },
  {
    title: "Bitcoin is Money (&) Currency",
    icon: "/assets/images/17edb581b_IMG_8768.jpg",
    url: "/media/files/0db27fb46_BitcoinisMoneyCurrency.pdf",
    description: "Parker Lewis makes the case that bitcoin isn't just money — it is the first money in history to also function as a currency without an issuer. No central bank, no standard weights and measures, no intermediary. Bitcoin does it all natively.",
  },
  {
    title: "Bitcoin is the Greatest Asymmetry",
    icon: "/assets/images/388f6fff6_Screenshot2026-07-09at105227AM.png",
    url: "https://x.com/parkeralewis/status/2009379860066799953",
    externalOnly: true,
    description: "A presentation Parker A. Lewis gave at Old Parkland in Dallas on December 10th — Bitcoin is the Greatest Asymmetry. It builds on the conclusion of his book, Gradually, Then Suddenly, exploring why bitcoin is the greatest asymmetry in the world today and what a bitcoin standard will look like.",
  },
];

export const farringtonItems = [
  {
    title: "Number Go Down",
    icon: "/assets/images/0dee233b5_IMG_8769.jpg",
    url: "https://x.com/allenf32/status/2045477517201477686",
    externalOnly: true,
    description: "Allen Farrington and Sacha Meyers dismantle the fiat economist's fear of deflation — distinguishing good deflation (the dividend of entrepreneurial progress) from bad deflation (the penance of credit unwinds) — and argue that in a society with honest money, the number should go down.",
  },
];

export const unchainedItems = [
  {
    title: "21 Million is Non-Negotiable",
    icon: "/assets/images/ccb146dd7_IMG_9252.jpeg",
    url: "https://www.unchained.com/blog/21-million-is-non-negotiable",
    externalOnly: true,
    externalLabel: "Read article",
    description: "An essay from Unchained on why Bitcoin's fixed supply of 21 million is the one line that cannot be moved — the engineering, incentive, and consensus reasons no one can credibly change the cap, and why that certainty is the foundation of Bitcoin's value.",
  },
];

export const bullBitcoinItems = [
  {
    title: "The Cost of a False Alarm",
    url: "https://x.com/bullbitcoin_/status/2135363437337207006",
    externalOnly: true,
    externalLabel: "Read it on X",
    description: "Should you have to move your bitcoin to protect the value of ours? Bull Bitcoin argues against rushing Bitcoin's first big change to its cryptography — on fear and falling prices, who gets to decide about your keys, and what the company learned from testing quantum-resistant signatures in a real wallet. A 14-minute read.",
  },
];

export default function ArchiveSection() {
  return (
    <section id="archive" className="relative py-12 md:py-16">
      <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />

      <div className="max-w-4xl mx-auto px-6 lg:px-12">
        {/* Essays list — two columns on desktop to reduce scrolling */}
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {essays.map((item, i) => (
            <LiteratureCard key={item.title} item={item} index={i} />
          ))}
        </div>

        {/* Bitclank Bill Reading List */}
        <div className="mt-12 md:mt-16 mb-12 md:mb-16">
          <ReadingListLink />
        </div>

        {/* Saifedean Ammous section */}
        <div className="mt-12 md:mt-16 mb-8 md:mb-10">
          <p className="x-eyebrow font-mono text-xs tracking-[0.3em] uppercase text-lead mb-3">
            Further Reading
          </p>
          <h2 className="x-h2 font-heading text-3xl md:text-4xl font-light text-ink leading-tight">
            Saifedean Ammous
          </h2>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)] mt-4" />
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {saifedeanItems.map((item, i) => (
            <LiteratureCard key={item.title} item={item} index={i} />
          ))}
        </div>

        {/* Parker A. Lewis section */}
        <div className="mt-12 md:mt-16 mb-8 md:mb-10">
          <p className="x-eyebrow font-mono text-xs tracking-[0.3em] uppercase text-lead mb-3">
            Further Reading
          </p>
          <h2 className="x-h2 font-heading text-3xl md:text-4xl font-light text-ink leading-tight">
            Parker A. Lewis
          </h2>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)] mt-4" />
          <img
            src="/assets/images/8c1a70660_IMG_8767.jpeg"
            alt="Parker A. Lewis"
            className="w-16 h-16 md:w-20 md:h-20 mt-6 object-cover"
          />
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {parkerLewisItems.map((item, i) => (
            <LiteratureCard key={item.title} item={item} index={i} />
          ))}
        </div>

        {/* Allen Farrington section */}
        <div className="mt-12 md:mt-16 mb-8 md:mb-10">
          <p className="x-eyebrow font-mono text-xs tracking-[0.3em] uppercase text-lead mb-3">
            Further Reading
          </p>
          <h2 className="x-h2 font-heading text-3xl md:text-4xl font-light text-ink leading-tight">
            Allen Farrington
          </h2>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)] mt-4" />
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {farringtonItems.map((item, i) => (
            <LiteratureCard key={item.title} item={item} index={i} />
          ))}
        </div>

        {/* Further Reading */}
        <div className="mt-12 md:mt-16 mb-8 md:mb-10">
          <p className="x-eyebrow font-mono text-xs tracking-[0.3em] uppercase text-lead mb-3">
            Further Reading
          </p>
          <h2 className="x-h2 font-heading text-3xl md:text-4xl font-light text-ink leading-tight">
            Phil Geiger
          </h2>
          <p className="font-mono text-xs text-lead/70 mt-1 tracking-wide">
            unchained.com
          </p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)] mt-4" />
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {unchainedItems.map((item, i) => (
            <LiteratureCard key={item.title} item={item} index={i} />
          ))}
        </div>

        {/* Bull Bitcoin section */}
        <div className="mt-12 md:mt-16 mb-8 md:mb-10">
          <p className="x-eyebrow font-mono text-xs tracking-[0.3em] uppercase text-lead mb-3">
            Further Reading
          </p>
          <h2 className="x-h2 font-heading text-3xl md:text-4xl font-light text-ink leading-tight">
            Bull Bitcoin
          </h2>
          <Link to="/quantum" className="inline-block font-body text-[15px] text-lead underline underline-offset-4 hover:text-ink mt-2">
            New to this? Start with our Quantum page
          </Link>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)] mt-4" />
        </div>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {bullBitcoinItems.map((item, i) => (
            <LiteratureCard key={item.title} item={item} index={i} />
          ))}
        </div>

      </div>
    </section>
  );
}