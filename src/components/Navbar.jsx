import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Sun,
  Moon,
  Menu,
  X,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Compass,
} from "lucide-react";
import { LiteratureIcon, ResourcesIcon, LabsIcon, DicePassphraseIcon, VideoEssaysIcon, QuantumIcon, MuseumIcon } from "@/components/icons/sections";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import BtcTicker from "@/components/BtcTicker";
import OrangeCubeLogo from "@/components/OrangeCubeLogo";
import SearchBar from "@/components/SearchBar";
import BeerTip from "@/components/BeerTip";
import { useTheme } from "@/components/ThemeProvider";
import { LABS_LABEL, LABS_PATH, DICE_LABEL, DICE_PATH } from "@/lib/labs";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const pageOrder = ["/", "/literature", "/resources", "/labs", "/oogabooga-land", "/dice-passphrase", "/dice-entropy", "/passphrase", "/video-essays", "/quantum"];
  const goRelative = (dir) => {
    const idx = pageOrder.indexOf(location.pathname);
    const next = idx === -1 ? 0 : (idx + dir + pageOrder.length) % pageOrder.length;
    navigate(pageOrder[next]);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`x-nav fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${scrolled ? "x-nav-scrolled " : ""}${
        scrolled
          ? "bg-parchment/95 backdrop-blur-sm border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <OrangeCubeLogo className="h-6 w-6 shrink-0" />
          <span className="x-brand font-heading text-lg tracking-wide text-ink">
            Bitcoin Guide
          </span>
        </Link>
        <div className="hidden md:flex flex-1 max-w-xs ml-8">
          <SearchBar />
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <div className="flex items-center gap-1">
            <button
              onClick={() => goRelative(-1)}
              aria-label="Go back"
              className="flex items-center justify-center h-8 w-8 rounded text-lead hover:text-ink transition-colors duration-300"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              onClick={() => goRelative(1)}
              aria-label="Go forward"
              className="flex items-center justify-center h-8 w-8 rounded text-lead hover:text-ink transition-colors duration-300"
            >
              <ArrowRight size={16} />
            </button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="hidden md:flex items-center gap-1.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300">
                <Compass size={15} className="text-[var(--page-accent)]" />
                Navigate
                <ChevronDown size={12} className="opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-52 bg-popover border-border"
            >
              <DropdownMenuLabel className="font-mono text-[10px] tracking-[0.2em] uppercase text-lead/60">
                Pages
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  to="/literature"
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <LiteratureIcon size={16} className="text-[#009DFF]" />
                  Literature
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to="/resources"
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <ResourcesIcon size={16} className="text-[#FF8C00]" />
                  Resources
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to={LABS_PATH}
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <LabsIcon size={16} className="text-[var(--labs-accent)]" />
                  {LABS_LABEL}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to={DICE_PATH}
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <DicePassphraseIcon size={16} />
                  {DICE_LABEL}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to="/video-essays"
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <VideoEssaysIcon size={16} className="text-[#FACC15]" />
                  Video Essays
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to="/quantum"
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <QuantumIcon size={16} className="text-[#EC4899]" />
                  Quantum
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to="/genesis-museum"
                  className="flex items-center gap-2.5 font-mono text-xs tracking-[0.15em] uppercase text-lead hover:text-ink"
                >
                  <MuseumIcon size={16} className="text-[#A855F7]" />
                  Genesis Museum
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open navigation menu"
            className="md:hidden flex items-center justify-center h-8 w-8 rounded text-lead hover:text-ink transition-colors duration-300 menu-pulse"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <BeerTip />
          <button
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className={`flex items-center justify-center h-8 w-8 rounded transition-colors duration-300 ${
              theme === "dark"
                ? "text-yellow-400 hover:text-yellow-300"
                : "text-lead hover:text-ink"
            }`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} className="text-teal-500" />}
          </button>

          <BtcTicker className="hidden md:block" />
        </div>
      </div>

      {menuOpen && (
        <div
          className="md:hidden fixed inset-0 top-16 z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}
      {menuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 z-50 bg-parchment border-b border-border shadow-lg">
          <div className="px-6 py-4 flex flex-col gap-1">
            <div className="flex items-center gap-1 mb-2">
              <button
                onClick={() => goRelative(-1)}
                aria-label="Go back"
                className="flex items-center justify-center h-8 w-8 rounded text-lead hover:text-ink transition-colors duration-300"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                onClick={() => goRelative(1)}
                aria-label="Go forward"
                className="flex items-center justify-center h-8 w-8 rounded text-lead hover:text-ink transition-colors duration-300"
              >
                <ArrowRight size={16} />
              </button>
            </div>
            <Link
              to="/literature"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <LiteratureIcon size={16} className="text-[#009DFF]" />
              Literature
            </Link>
            <Link
              to="/resources"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <ResourcesIcon size={16} className="text-[#FF8C00]" />
              Resources
            </Link>
            <Link
              to={LABS_PATH}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <LabsIcon size={16} className="text-[var(--labs-accent)]" />
              {LABS_LABEL}
            </Link>
            <Link
              to={DICE_PATH}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <DicePassphraseIcon size={16} />
              {DICE_LABEL}
            </Link>
            <Link
              to="/video-essays"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <VideoEssaysIcon size={16} className="text-[#FACC15]" />
              Video Essays
            </Link>
            <Link
              to="/quantum"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <QuantumIcon size={16} className="text-[#EC4899]" />
              Quantum
            </Link>
            <Link
              to="/genesis-museum"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 font-mono text-xs tracking-[0.2em] uppercase text-lead hover:text-ink transition-colors duration-300"
            >
              <MuseumIcon size={16} className="text-[#A855F7]" />
              Genesis Museum
            </Link>
          </div>
        </div>
      )}

      <div className="x-tickerbar md:hidden fixed left-0 right-0 top-16 z-30 h-9 flex items-center justify-center bg-parchment/95 backdrop-blur-sm border-b border-border">
        <BtcTicker />
      </div>
    </nav>
  );
}