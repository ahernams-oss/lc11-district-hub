import type { ReactNode } from "react";
import { shouldKeepWordTogether } from "@/lib/word-keeping";

/**
 * Replaces "//" with newlines for flexible break control in CMS fields.
 */
export function normalizeBreaks(text: string): string {
  return text.replace(/\r\n?/g, "\n").replace(/[^\S\n]*(?<!:)\/\/[^\S\n]*/g, "\n");
}

/**
 * Keeps hyphenated words (e.g. "Ex-Governadores") from splitting at the hyphen,
 * so the line breaks before the whole word instead.
 */
function keepHyphenatedTogether(segment: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];

  segment.split(/(\s+)/).forEach((piece, pieceIndex) => {
    if (!piece) return;

    nodes.push(
      shouldKeepWordTogether(piece) ? (
        <span key={`${keyPrefix}-${pieceIndex}`} className="whitespace-nowrap">
          {piece}
        </span>
      ) : (
        piece
      ),
    );
  });

  return nodes;
}

function renderFormattedLines(text: string): ReactNode[][] {
  let bold = false;

  return normalizeBreaks(text || "").split("\n").map((line, lineIndex) => {
    const segments: ReactNode[] = [];
    const parts = line.split("**");

    parts.forEach((part, partIndex) => {
      if (part) {
        segments.push(
          bold
            ? <strong key={`${lineIndex}-${partIndex}`} className="font-bold">{keepHyphenatedTogether(part, `${lineIndex}-${partIndex}-s`)}</strong>
            : keepHyphenatedTogether(part, `${lineIndex}-${partIndex}-p`),
        );
      }
      if (partIndex < parts.length - 1) bold = !bold;
    });

    return segments;
  });
}

/**
 * Renders text with **double asterisks** as <strong> elements.
 */
export function BoldText({ text }: { text: string }): ReactNode {
  const lines = renderFormattedLines(text);
  return lines.map((line, index) => (
    <span key={index}>
      {index > 0 && <br />}
      {line}
    </span>
  ));
}

/**
 * Central component for rendering CMS text.
 * Handles:
 * 1. "//" as line breaks
 * 2. "**bold**" markdown
 * 3. Multi-line block rendering
 */
export function BreakableText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const lines = renderFormattedLines(text);
  
  if (lines.length <= 1) {
    return (
      <span className={`whitespace-pre-wrap ${className ?? ""}`}>
        {lines[0]}
      </span>
    );
  }
  
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block min-h-[1lh] whitespace-pre-wrap">
          {line}
        </span>
      ))}
    </span>
  );
}
