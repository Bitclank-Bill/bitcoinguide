import React from "react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import InstagramTopLink from "@/components/video/InstagramTopLink";
import SlideshowGallery from "@/components/video/SlideshowGallery";
import { VideoEssaysIcon } from "@/components/icons/sections";

export default function VideoEssays() {
  return (
    <div className="x-page min-h-screen bg-parchment">
      <Navbar />

      <section className="x-head relative pt-36 pb-2 md:pt-36 md:pb-4">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-3 mb-2">
            <VideoEssaysIcon className="h-12 w-12 md:h-14 md:w-14 text-[#FACC15]" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">
              Video Essays
            </h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">
            Short reels and self-paced slideshows based on the essays from the Literature section.
          </p>
          <InstagramTopLink />
          <div className="x-rule w-12 h-px bg-[var(--page-accent)] mt-3" />
          <p className="text-sm text-lead mt-4 max-w-xl leading-relaxed">
            Pick a cube below to open an essay, then toggle between watching the reel or browsing the slideshow at your own pace.
          </p>
        </div>
      </section>

      <section className="relative pb-20">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <SlideshowGallery />
        </div>
      </section>

      <FooterSection />
    </div>
  );
}