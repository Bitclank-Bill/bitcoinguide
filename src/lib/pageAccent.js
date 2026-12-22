import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "@/components/ThemeProvider";

// Per-page accent palette — each value matches that page's icon color.
// `light` is tuned for the parchment background, `dark` for the charcoal background.
const ACCENTS = {
  "/literature": { light: "#009DFF", dark: "#00E5FF" },
  "/resources": { light: "#FF8C00", dark: "#FFA940" },
  "/dice-passphrase": { light: "#8B5CF6", dark: "#A78BFA" },
  "/dice-entropy": { light: "#8B5CF6", dark: "#A78BFA" },
  "/passphrase": { light: "#16A34A", dark: "#4ADE80" },
  "/video-essays": { light: "#A16207", dark: "#FDE047" },
  "/quantum": { light: "#BE185D", dark: "#F472B6" },
  "/gradually-then-suddenly-summary": { light: "#009DFF", dark: "#00E5FF" },
  "/entropylab": { light: "#8B5CF6", dark: "#A78BFA" },
  "/labs": { light: "#4D7C0F", dark: "#84CC16" },
  "/oogabooga-land": { light: "#4D7C0F", dark: "#84CC16" },
  "/genesis-museum": { light: "#9333EA", dark: "#C77DFF" },
  "/ooga-chat": { light: "#7C3AED", dark: "#B18AFF" },
};

// Fallback (verdigris) for any route not listed above.
const DEFAULT_ACCENT = { light: "#12703A", dark: "#3BE477" };

export function usePageAccent() {
  const { theme } = useTheme();
  const location = useLocation();
  const palette = ACCENTS[location.pathname] || DEFAULT_ACCENT;
  return palette[theme === "dark" ? "dark" : "light"];
}

export function PageAccentSetter() {
  const accent = usePageAccent();
  useEffect(() => {
    document.documentElement.style.setProperty("--page-accent", accent);
  }, [accent]);
  return null;
}