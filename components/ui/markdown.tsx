"use client";

/* Minimal, safe Markdown for assistant replies. Builds React elements directly (never sets HTML), so model output can't
 * inject markup or scripts. Supports what Lumi actually writes: headings, paragraphs, ordered / bulleted lists, bold,
 * italic, inline code, fenced code blocks, tables, rules, http(s) links and links to Applivo's own pages (/subscription). Anything else renders as plain text. */

import Link from "next/link";
import { Fragment, type ReactNode } from "react";

const SAFE_URL = /^https?:\/\/[^\s<>"']+$/i;

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  // order matters: code first (its content is literal), then links, bold, italic
  const re = /(`[^`]+`)|(\[[^\]]+\]\((https?:\/\/[^)\s]+|\/(?!\/)[^)\s]*)\))|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\s][^*]*\*)|(https?:\/\/[^\s<>()]+)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${i++}`;
    if (m[1]) out.push(<code key={k} className="rounded bg-[var(--app-nested)] px-1 py-0.5 font-mono text-[0.88em] text-zinc-100">{m[1].slice(1, -1)}</code>);
    else if (m[2]) {
      const label = m[2].slice(1, m[2].indexOf("]("));
      const url = m[3];
      if (url.startsWith("/")) out.push(<Link key={k} href={url} className="text-[var(--app-text)] underline underline-offset-2 hover:opacity-80">{label}</Link>);
      else out.push(SAFE_URL.test(url) ? <a key={k} href={url} target="_blank" rel="noopener noreferrer" className="text-[var(--status-info)] underline underline-offset-2 hover:opacity-80">{label}</a> : label);
    } else if (m[4] || m[5]) out.push(<strong key={k} className="font-semibold text-white">{(m[4] || m[5]).slice(2, -2)}</strong>);
    else if (m[6]) out.push(<em key={k}>{m[6].slice(1, -1)}</em>);
    else if (m[7]) out.push(SAFE_URL.test(m[7]) ? <a key={k} href={m[7]} target="_blank" rel="noopener noreferrer" className="text-[var(--status-info)] underline underline-offset-2 break-all">{m[7]}</a> : m[7]);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { t: "h"; level: number; text: string }
  | { t: "p"; text: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "code"; text: string }
  | { t: "table"; rows: string[][] }
  | { t: "hr" };

const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_DIVIDER = /^\s*\|[\s:|-]*-[\s:|-]*\|\s*$/;
const cells = (line: string) => line.trim().slice(1, -1).split("|").map((c) => c.trim());

function parse(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => { if (para.length) { blocks.push({ t: "p", text: para.join(" ") }); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      flush();
      const body: string[] = [];
      for (i++; i < lines.length && !/^\s*```/.test(lines[i]); i++) body.push(lines[i]);
      blocks.push({ t: "code", text: body.join("\n") });
      continue;
    }
    if (TABLE_ROW.test(line) && TABLE_DIVIDER.test(lines[i + 1] ?? "")) {
      flush();
      const rows = [cells(line)];
      for (i += 2; i < lines.length && TABLE_ROW.test(lines[i]); i++) rows.push(cells(lines[i]));
      i--;
      blocks.push({ t: "table", rows });
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); blocks.push({ t: "hr" }); continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) { flush(); blocks.push({ t: "h", level: h[1].length, text: h[2] }); continue; }
    const ul = /^\s*[-*•]\s+(.*)$/.exec(line), ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (ul || ol) {
      flush();
      const kind = ul ? "ul" : "ol";
      const prev = blocks[blocks.length - 1];
      const item = (ul || ol)![1].replace(/^\[[ xX]?\]\s*/, "");
      if (prev && prev.t === kind) prev.items.push(item); else blocks.push({ t: kind, items: [item] });
      continue;
    }
    if (!line.trim()) { flush(); continue; }
    para.push(line.trim());
  }
  flush();
  return blocks;
}

export function Markdown({ text, className }: { text: string; className?: string }) {
  const blocks = parse(text || "");
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        if (b.t === "h") {
          const cls = b.level <= 2 ? "mt-4 first:mt-0 mb-2 text-[15px] font-semibold text-white" : "mt-3 first:mt-0 mb-1.5 text-[13px] font-semibold uppercase tracking-wide text-zinc-400";
          return <p key={k} role="heading" aria-level={b.level + 1} className={cls}>{inline(b.text, k)}</p>;
        }
        if (b.t === "ul" || b.t === "ol") {
          const List = b.t === "ul" ? "ul" : "ol";
          return (
            <List key={k} className={b.t === "ul" ? "my-2 list-disc space-y-1 pl-5 marker:text-zinc-500" : "my-2 list-decimal space-y-1 pl-5 marker:text-zinc-500"}>
              {b.items.map((it, j) => <li key={j} className="pl-1">{inline(it, `${k}-${j}`)}</li>)}
            </List>
          );
        }
        if (b.t === "code") {
          return <pre key={k} className="my-2 overflow-x-auto rounded-lg border border-[var(--app-border)] bg-[var(--app-inset)] p-3 font-mono text-[12.5px] leading-relaxed text-zinc-200">{b.text}</pre>;
        }
        if (b.t === "hr") return <hr key={k} className="my-3 border-[var(--app-border)]" />;
        if (b.t === "table") {
          const [head, ...body] = b.rows;
          return (
            <div key={k} className="my-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead><tr>{head.map((c, j) => <th key={j} className="border-b border-[var(--app-border-strong)] py-1.5 pr-4 font-semibold text-white">{inline(c, `${k}-h${j}`)}</th>)}</tr></thead>
                <tbody>{body.map((row, r) => <tr key={r}>{row.map((c, j) => <td key={j} className="border-b border-[var(--app-border)] py-1.5 pr-4 align-top">{inline(c, `${k}-${r}-${j}`)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
        if (b.t !== "p") return null;
        return <p key={k} className="my-2 first:mt-0 last:mb-0">{inline(b.text, k).map((n, j) => <Fragment key={j}>{n}</Fragment>)}</p>;
      })}
    </div>
  );
}
