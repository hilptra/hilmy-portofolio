import { Fragment, memo, type ReactNode } from "react";

function isSafeLinkHref(rawHref: string): boolean {
  const trimmed = rawHref.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed, "https://example.invalid");
    return (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

const INLINE_TOKEN_REGEX =
  /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_TOKEN_REGEX);
  const nodes: ReactNode[] = [];

  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (!part) continue;
    const key = `${keyPrefix}-${i}`;

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      nodes.push(
        <code
          key={key}
          className="rounded-xs bg-deep-blue px-1 py-0.5 font-label text-[11px] text-pixel-yellow border border-outline-variant/60"
        >
          {part.slice(1, -1)}
        </code>,
      );
      continue;
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      nodes.push(
        <strong key={key} className="font-semibold text-warm-cream">
          {part.slice(2, -2)}
        </strong>,
      );
      continue;
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      nodes.push(
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>,
      );
      continue;
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2].trim();
      if (isSafeLinkHref(href)) {
        const isExternal =
          href.startsWith("https://") || href.startsWith("http://");
        nodes.push(
          <a
            key={key}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="underline decoration-turquoise/80 text-turquoise hover:text-pixel-yellow transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pixel-yellow rounded-xs"
          >
            {label}
          </a>,
        );
        continue;
      }
    }

    nodes.push(<Fragment key={key}>{part}</Fragment>);
  }

  return nodes;
}

/**
 * Pure React Markdown renderer with zero `dangerouslySetInnerHTML` and strict
 * URL protocol filtering (`https:`, `http:`, `mailto:` only).
 */
export const SafeMarkdown = memo(function SafeMarkdown({
  content,
}: {
  content: string;
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-xs border border-outline-variant bg-deep-blue p-2.5 font-label text-[11px] leading-relaxed text-warm-cream"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Blank line
    if (line.trim() === "") {
      i += 1;
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="list-disc pl-4 flex flex-col gap-1 text-body-sm"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="list-decimal pl-4 flex flex-col gap-1 text-body-sm"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trimStart().startsWith("```") &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="text-body-sm leading-relaxed text-pretty">
        {renderInline(paraLines.join(" "), `p-${i}`)}
      </p>,
    );
  }

  return <div className="flex flex-col gap-2 break-words">{blocks}</div>;
});
