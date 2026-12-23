import { Fragment } from "react";
import Link from "next/link";

type Block = { type: "p" | "ul" | "ol"; lines: string[] };

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

function parse(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "p", lines: paragraph });
    paragraph = [];
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    const number = /^\d+[.)]\s+(.*)$/.exec(line);
    const match = bullet ?? number;
    if (match) {
      flush();
      const type = bullet ? "ul" : "ol";
      const last = blocks.at(-1);
      if (last && last.type === type) last.lines.push(match[1]);
      else blocks.push({ type, lines: [match[1]] });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

function inline(text: string, keyBase: string) {
  return text
    .split(INLINE)
    .filter(Boolean)
    .map((part, i) => {
      const key = `${keyBase}-${i}`;
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return <strong key={key}>{part.slice(2, -2)}</strong>;
      }
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
      if (link) {
        const [, label, href] = link;
        // Internal links only; anything else is shown as plain text
        if (href.startsWith("/") && !href.startsWith("//")) {
          return (
            <Link
              key={key}
              href={href}
              className="text-navy hover:text-terracotta font-medium underline underline-offset-2"
            >
              {label}
            </Link>
          );
        }
        return <Fragment key={key}>{label}</Fragment>;
      }
      return <Fragment key={key}>{part}</Fragment>;
    });
}

export function ChatMarkdown({ text }: { text: string }) {
  return (
    <div className="space-y-2">
      {parse(text).map((block, bi) => {
        if (block.type === "p") {
          return (
            <p key={bi}>
              {block.lines.map((line, li) => (
                <Fragment key={li}>
                  {li > 0 && <br />}
                  {inline(line, `${bi}-${li}`)}
                </Fragment>
              ))}
            </p>
          );
        }
        const List = block.type === "ul" ? "ul" : "ol";
        return (
          <List
            key={bi}
            className={block.type === "ul" ? "list-disc space-y-1 pl-5" : "list-decimal space-y-1 pl-5"}
          >
            {block.lines.map((line, li) => (
              <li key={li}>{inline(line, `${bi}-${li}`)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
