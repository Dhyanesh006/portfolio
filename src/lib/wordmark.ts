import type { CSSProperties } from "react";

export const NAME_LETTERS = ["D", "H", "Y", "A", "N", "E", "S", "H"] as const;

export const WORDMARK_TRACKING = "-0.02em";
export const WORDMARK_START_TRACKING = "0.08em";

export const WORDMARK_STYLE: CSSProperties = {
  fontFamily: "var(--font-display-serif), Georgia, serif",
  fontWeight: 800,
  fontSize: "clamp(3.25rem, 16.5vw, 20rem)",
  lineHeight: 0.9,
  letterSpacing: WORDMARK_TRACKING,
};

export const WORDMARK_TEXT = NAME_LETTERS.join("");

export const WORDMARK_OUTLINE = {
  color: "transparent",
  WebkitTextStroke: "0.02em rgba(255, 255, 255, 0.95)",
  paintOrder: "stroke fill",
  filter:
    "drop-shadow(0 0 1.5px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 4px rgba(0, 0, 0, 0.7))",
} as const;
