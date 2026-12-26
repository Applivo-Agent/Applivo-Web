import React from "react";

export type IeeeDiagramKind =
  | "agent-pipeline"
  | "match-scoring"
  | "chrome-extension"
  | "review-vs-autosubmit"
  | "screening-grounding"
  | "resume-ats-pipeline"
  | "applivo-architecture"
  | "listing-filter-funnel"
  | "followup-cadence"
  | "weekly-workflow"
  | "responsible-ai-loop"
  | "tracking-state-machine";

/** [x, y, width, title, detail, key step] on a canvas 680 wide. Every box is BOX_H tall. */
type Box = [x: number, y: number, w: number, title: string, sub: string, key?: boolean];
type Side = "l" | "r" | "t" | "b";
/** "ai.r > score.l", with an optional label. */
type Edge = string | [edge: string, label: string];

interface Diagram {
  h: number;
  zones?: [x: number, y: number, w: number, h: number, label: string][];
  boxes: Record<string, Box>;
  edges: Edge[];
  /** Phone layout, top to bottom: a row holds one or two box ids. A row starting with "#" is a group name, with "~" a note, with "+" joins the row above without an arrow. */
  phone: string[];
}

const BOX_H = 50;

/* The colours are set once per theme here. Do not add zinc or white classes with a light variant inside the diagrams:
 * the site already flips those colours in light mode, so a second flip turns the boxes black. */
export const FIGURE_THEME =
  "[--fig-bg:#0e0e10] [--fig-zone:#131316] [--fig-box:#1a1a1d] [--fig-key:#26262a] [--fig-line:#2f2f34] [--fig-key-line:#6b6b73] [--fig-arrow:#85858e] [--fig-text:#f4f4f5] [--fig-sub:#a1a1aa] " +
  "[html.light_&]:[--fig-bg:#ffffff] [html.light_&]:[--fig-zone:#f7f7f8] [html.light_&]:[--fig-box:#ffffff] [html.light_&]:[--fig-key:#f0f0f2] [html.light_&]:[--fig-line:#dcdce0] [html.light_&]:[--fig-key-line:#8e8e97] [html.light_&]:[--fig-arrow:#8a8a93] [html.light_&]:[--fig-text:#18181b] [html.light_&]:[--fig-sub:#5f5f68]";

/** Five equal columns. */
const C5 = [0, 141, 282, 423, 564];
/** Four equal columns. */
const C4 = [0, 178, 356, 534];

const DIAGRAMS: Record<IeeeDiagramKind, Diagram> = {
  "agent-pipeline": {
    h: 350,
    zones: [[0, 0, 424, 350, "Applivo backend"], [452, 0, 228, 350, "Your Chrome"]],
    boxes: {
      find: [14, 34, 120, "Find listings", "From Internshala"],
      ai: [152, 34, 120, "Read with AI", "OpenRouter language model"],
      score: [290, 34, 120, "Score the match", "Skills 60, level 40", true],
      limit: [14, 118, 258, "Daily limit check", "50, 100 or 150 a day, by plan"],
      queue: [290, 118, 120, "Apply queue", "Up to 30 a run"],
      profile: [14, 202, 258, "Your profile and resume", "The only facts answers can use"],
      answers: [290, 202, 120, "Draft answers", "For the form"],
      ext: [466, 34, 200, "Applivo extension", "Paired with your account"],
      open: [466, 118, 200, "Open the listing", "In your signed-in tab"],
      fill: [466, 202, 200, "Fill the form", "Then check every field"],
      mode: [466, 286, 200, "Review or auto-submit", "You choose for each run", true],
      board: [14, 286, 396, "Your dashboard", "Every application and its status"],
    },
    edges: ["find.r > ai.l", "ai.r > score.l", "score.b > queue.t", "limit.r > queue.l", "profile.r > answers.l", "ext.b > open.t", "queue.r > open.l", "open.b > fill.t", "answers.r > fill.l", "fill.b > mode.t", "mode.l > board.r"],
    phone: ["#Applivo backend", "find ai", "score", "limit queue", "#Your Chrome", "open", "profile answers", "fill", "mode", "#Applivo backend", "board"],
  },
  "match-scoring": {
    h: 200,
    zones: [[338, 0, 190, 200, "Fixed math, no AI"]],
    boxes: {
      job: [0, 44, 136, "Job listing", "The full description"],
      ai: [164, 44, 136, "AI finds the skills", "OpenRouter AI extraction"],
      resume: [0, 134, 136, "Your resume", "Skills and experience"],
      norm: [164, 134, 136, "Tidy skill names", "ReactJS = React"],
      skills: [352, 44, 162, "Skills, 60%", "70% required, 30% extra"],
      level: [352, 134, 162, "Experience, 40%", "Your level and the role's"],
      score: [556, 89, 124, "Match score", "60% or more is high", true],
    },
    edges: ["job.r > ai.l", "resume.r > norm.l", "ai.r > skills.l", "ai.r > level.l", "norm.r > skills.l", "norm.r > level.l", "skills.r > score.l", "level.r > score.l"],
    phone: ["job resume", "ai norm", "#Fixed math, no AI", "skills level", "score"],
  },
  "chrome-extension": {
    h: 266,
    zones: [[0, 0, 390, 266, "Your Chrome"], [434, 0, 246, 266, "Applivo backend"]],
    boxes: {
      tab: [14, 34, 172, "Your signed-in tab", "Passwords stay here", true],
      key: [204, 34, 172, "Connection key", "Kept in the extension"],
      form: [14, 118, 172, "Form questions", "Only what the page shows"],
      fill: [204, 118, 172, "Fill the form", "One tab at a time"],
      halt: [14, 202, 172, "Stops for you", "CAPTCHA, OTP or sign-in"],
      send: [204, 202, 172, "Submit", "The way you chose", true],
      plan: [448, 34, 218, "Plan and daily limit", "Checked before each run"],
      answers: [448, 118, 218, "Answer drafts", "Built from your profile"],
      log: [448, 202, 218, "Application history", "No job-site passwords stored"],
    },
    edges: ["tab.b > form.t", "form.r > fill.l", "fill.b > send.t", "fill.b > halt.t", "key.r > plan.l", "answers.l > fill.r", "send.r > log.l"],
    phone: ["#Your Chrome", "tab key", "#Applivo backend", "plan answers", "#Your Chrome", "form fill", "halt send", "#Applivo backend", "log"],
  },
  "review-vs-autosubmit": {
    h: 170,
    boxes: {
      pick: [C5[0], 60, 116, "Pick jobs", "Up to 30 a run"],
      fill: [C5[1], 60, 116, "Fill and check", "Every field"],
      mode: [C5[2], 60, 116, "Which mode?", "You chose it", true],
      review: [C5[3], 0, 116, "Review mode", "You press submit"],
      auto: [C5[3], 120, 116, "Auto-submit", "You agreed first"],
      sent: [C5[4], 60, 116, "Check it went", "Sent, or not sure", true],
    },
    edges: ["pick.r > fill.l", "fill.r > mode.l", "mode.r > review.l", "mode.r > auto.l", "review.r > sent.l", "auto.r > sent.l"],
    phone: ["pick", "fill", "mode", "review auto", "sent"],
  },
  "screening-grounding": {
    h: 186,
    boxes: {
      profile: [C4[0], 0, 146, "Your profile", "Skills, study, links"],
      proof: [C4[0], 68, 146, "Your projects", "Resume and GitHub"],
      question: [C4[0], 136, 146, "The question", "And its length limit"],
      facts: [C4[1], 68, 146, "Pick the true facts", "Nothing made up", true],
      ai: [C4[2], 68, 146, "AI writes a draft", "Data collection off"],
      out: [C4[3], 68, 146, "Answer for you", "Read it and edit it", true],
    },
    edges: ["profile.r > facts.l", "proof.r > facts.l", "question.r > facts.l", "facts.r > ai.l", "ai.r > out.l"],
    phone: ["profile proof", "+question", "facts", "ai", "out"],
  },
  "resume-ats-pipeline": {
    h: 50,
    boxes: {
      up: [C5[0], 0, 116, "Upload", "PDF or DOCX, 10 MB"],
      read: [C5[1], 0, 116, "Read the text", "Scans too, with OCR"],
      sort: [C5[2], 0, 116, "Build sections", "In a single column", true],
      tpl: [C5[3], 0, 116, "Pick a template", "7 LaTeX designs"],
      out: [C5[4], 0, 116, "Export", "PDF or Overleaf", true],
    },
    edges: ["up.r > read.l", "read.r > sort.l", "sort.r > tpl.l", "tpl.r > out.l"],
    phone: ["up", "read", "sort", "tpl", "out"],
  },
  "applivo-architecture": {
    h: 354,
    zones: [[0, 0, 680, 98, "Your side"], [0, 128, 680, 98, "Backend"], [0, 256, 680, 98, "Services"]],
    boxes: {
      web: [14, 34, 196, "Web app", "Candidate web dashboard"],
      ext: [242, 34, 196, "Chrome extension", "Fills the forms"],
      site: [470, 34, 196, "Job site", "In your signed-in tab"],
      api: [14, 162, 196, "Cloud API", "Syncs runs and progress", true],
      plan: [242, 162, 196, "Plan limits", "50, 100 or 150 a day"],
      queue: [470, 162, 196, "Background workers", "Async scoring & ingestion"],
      db: [14, 290, 196, "Data store", "Encrypted account records"],
      pay: [242, 290, 196, "Payments", "Razorpay"],
      ai: [470, 290, 196, "AI model", "OpenRouter language engine"],
    },
    edges: ["web.b > api.t", "ext.r > site.l", "ext.b > plan.t", "api.r > plan.l", "plan.r > queue.l", "api.b > db.t", "plan.b > pay.t", "queue.b > ai.t"],
    phone: ["#Your side", "web ext", "+site", "#Backend", "api plan", "+queue", "#Services", "db pay", "+ai"],
  },
  "listing-filter-funnel": {
    h: 136,
    boxes: {
      feed: [C5[0], 0, 116, "New listings", "From job sites"],
      real: [C5[1], 0, 116, "Is it real?", "No fees, clear pay"],
      fit: [C5[2], 0, 116, "Does it suit you?", "Dates, mode, pay"],
      match: [C5[3], 0, 116, "Is it a match?", "60% or more", true],
      go: [C5[4], 0, 116, "Apply queue", "Ready to send", true],
      skip: [141, 86, 398, "Skipped", "Does not use your daily limit"],
    },
    edges: ["feed.r > real.l", "real.r > fit.l", "fit.r > match.l", "match.r > go.l", "real.b > skip.t", "fit.b > skip.t", "match.b > skip.t"],
    phone: ["feed", "real", "fit", "match", "go", "~A listing that fails any check is skipped and does not use your daily limit."],
  },
  "followup-cadence": {
    h: 170,
    boxes: {
      sent: [C4[0], 60, 146, "You apply", "Note the date"],
      wait: [C4[1], 60, 146, "Wait 7 days", "Give them time"],
      nudge: [C4[2], 60, 146, "Send one follow-up", "Three short sentences", true],
      yes: [C4[3], 0, 146, "Interview", "Thank them in 24 hours"],
      no: [C4[3], 120, 146, "No reply", "Close it and move on"],
    },
    edges: ["sent.r > wait.l", "wait.r > nudge.l", "nudge.r > yes.l", "nudge.r > no.l"],
    phone: ["sent", "wait", "nudge", "yes no"],
  },
  "weekly-workflow": {
    h: 100,
    boxes: {
      mon: [C5[0], 0, 116, "Monday", "Find and shortlist"],
      tue: [C5[1], 0, 116, "Tue and Wed", "Tailor and apply", true],
      thu: [C5[2], 0, 116, "Thursday", "Send follow-ups"],
      fri: [C5[3], 0, 116, "Friday", "Look at results"],
      upd: [C5[4], 0, 116, "Update profile", "Fix what is missing"],
    },
    edges: ["mon.r > tue.l", "tue.r > thu.l", "thu.r > fri.l", "fri.r > upd.l", ["upd.b > mon.b", "Next week starts with what you learned"]],
    phone: ["mon", "tue", "thu", "fri", "upd", "~Next week starts with what you learned."],
  },
  "responsible-ai-loop": {
    h: 140,
    boxes: {
      terms: [C4[0], 0, 146, "What the job asks", "Key skills and terms"],
      past: [C4[0], 90, 146, "What you have done", "Facts in your resume"],
      gap: [C4[1], 45, 146, "Compare the two", "Wording, or a real gap"],
      draft: [C4[2], 45, 146, "AI writes a draft", "Only from your facts"],
      you: [C4[3], 45, 146, "You check it", "Edit, then submit", true],
    },
    edges: ["terms.r > gap.l", "past.r > gap.l", "gap.r > draft.l", "draft.r > you.l"],
    phone: ["terms past", "gap", "draft", "you"],
  },
  "tracking-state-machine": {
    h: 136,
    boxes: {
      wait: [C5[0], 0, 116, "Needs approval", "Waiting for you"],
      queued: [C5[1], 0, 116, "Queued", "Ready to send"],
      applied: [C5[2], 0, 116, "Applied", "Confirmed as sent", true],
      talk: [C5[3], 0, 116, "Interview", "They want to talk"],
      offer: [C5[4], 0, 116, "Offer", "You got it", true],
      skip: [112, 86, 174, "Skipped or failed", "Closed, duplicate or error"],
      no: [310, 86, 201, "Rejected", "The company said no"],
    },
    edges: ["wait.r > queued.l", "queued.r > applied.l", "applied.r > talk.l", "talk.r > offer.l", "queued.b > skip.t", "applied.b > no.t", "talk.b > no.t"],
    phone: ["wait", "queued", "applied", "talk", "offer", "~An application can also end as skipped or failed before it is sent, or rejected after."],
  },
};

function anchor([x, y, w]: Box, side: Side): [number, number] {
  if (side === "l") return [x, y + BOX_H / 2];
  if (side === "r") return [x + w, y + BOX_H / 2];
  return [x + w / 2, side === "t" ? y : y + BOX_H];
}

/** A straight line when the boxes face each other, otherwise one square turn halfway. Stops just short of the box it points at. */
function route(d: Diagram, edge: string): string {
  const [[from, fs], [to, ts]] = edge.split(" > ").map((p) => p.split(".")) as [string, Side][];
  const [x1, y1] = anchor(d.boxes[from], fs);
  const [x2, y2] = anchor(d.boxes[to], ts);
  const GAP = 3;
  if (fs === "b" && ts === "b") return `M ${x1} ${y1} V ${y1 + 30} H ${x2} V ${y2 + GAP}`;
  if (fs === "b") {
    const [bx, , bw] = d.boxes[to];
    if (x1 > bx + 12 && x1 < bx + bw - 12) return `M ${x1} ${y1} V ${y2 - GAP}`;
    return `M ${x1} ${y1} V ${(y1 + y2) / 2} H ${x2} V ${y2 - GAP}`;
  }
  const end = ts === "l" ? x2 - GAP : x2 + GAP;
  return y1 === y2 ? `M ${x1} ${y1} H ${end}` : `M ${x1} ${y1} H ${(x1 + x2) / 2} V ${y2} H ${end}`;
}

function WideDiagram({ kind, d }: { kind: string; d: Diagram }) {
  const tip = `fig-tip-${kind}`;
  return (
    <svg viewBox={`-1 -1 682 ${d.h + 2}`} className="hidden h-auto w-full sm:block" aria-hidden="true" style={{ fontFamily: "inherit" }}>
      <defs>
        <marker id={tip} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M 1.5 1 L 6.5 4 L 1.5 7" fill="none" stroke="var(--fig-arrow)" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      {d.zones?.map(([x, y, w, h, label]) => (
        <g key={label}>
          <rect x={x} y={y} width={w} height={h} rx={10} fill="var(--fig-zone)" stroke="var(--fig-line)" />
          <text x={x + 14} y={y + 21} fontSize={11} fill="var(--fig-sub)">{label}</text>
        </g>
      ))}
      {d.edges.map((e) => {
        const [edge, label] = typeof e === "string" ? [e, ""] : e;
        return (
          <g key={edge}>
            <path d={route(d, edge)} fill="none" stroke="var(--fig-arrow)" strokeWidth={1.2} strokeLinejoin="round" markerEnd={`url(#${tip})`} />
            {label && <text x={340} y={d.h - 4} textAnchor="middle" fontSize={11} fill="var(--fig-sub)">{label}</text>}
          </g>
        );
      })}
      {Object.entries(d.boxes).map(([id, [x, y, w, title, sub, key]]) => (
        <g key={id} data-box={id}>
          <rect x={x} y={y} width={w} height={BOX_H} rx={7} fill={key ? "var(--fig-key)" : "var(--fig-box)"} stroke={key ? "var(--fig-key-line)" : "var(--fig-line)"} />
          <text x={x + w / 2} y={y + 22} textAnchor="middle" fontSize={12.5} fontWeight={500} fill="var(--fig-text)">{title}</text>
          <text x={x + w / 2} y={y + 38} textAnchor="middle" fontSize={10.8} fill="var(--fig-sub)">{sub}</text>
        </g>
      ))}
    </svg>
  );
}

function PhoneDiagram({ d }: { d: Diagram }) {
  return (
    <div className="sm:hidden" aria-hidden="true">
      {d.phone.map((row, i) => {
        if (row[0] === "#") return <div key={i} className={`mb-2 text-[12px] text-[var(--fig-sub)] ${i ? "mt-5" : ""}`}>{row.slice(1)}</div>;
        if (row[0] === "~") return <p key={i} className="mt-4 text-[12px] leading-relaxed text-[var(--fig-sub)]">{row.slice(1)}</p>;
        const joined = row[0] === "+";
        const ids = row.replace("+", "").split(" ");
        return (
          <React.Fragment key={i}>
            {i > 0 && !joined && d.phone[i - 1][0] !== "#" && (
              <svg viewBox="0 0 10 18" className="mx-auto my-1 block h-[18px] w-[10px]">
                <path d="M 5 1 V 16 M 2 12.5 L 5 16 L 8 12.5" fill="none" stroke="var(--fig-arrow)" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <div className={`grid gap-2 ${joined ? "mt-2" : ""} ${ids.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {ids.map((id) => {
                const [, , , title, sub, key] = d.boxes[id];
                return (
                  <div key={id} className={`rounded-[8px] border px-2.5 py-2 text-center ${key ? "border-[var(--fig-key-line)] bg-[var(--fig-key)]" : "border-[var(--fig-line)] bg-[var(--fig-box)]"}`}>
                    <div className="text-[13px] font-medium leading-snug text-[var(--fig-text)]">{title}</div>
                    <div className="mt-0.5 text-[11.5px] leading-snug text-[var(--fig-sub)]">{sub}</div>
                  </div>
                );
              })}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** A diagram in a blog post: a wide drawing on larger screens, a top-to-bottom version on phones. */
export function IeeeArchitectureFigure({ kind, figureNumber, caption }: { kind: IeeeDiagramKind; figureNumber: number; caption: string }) {
  const d = DIAGRAMS[kind];
  return (
    <figure className={`${FIGURE_THEME} my-7 overflow-hidden rounded-[12px] border border-[var(--fig-line)] bg-[var(--fig-bg)]`}>
      <div role="img" aria-label={`${caption} Parts: ${Object.values(d.boxes).map((b) => b[3]).join(", ")}.`} className="p-4 sm:p-5">
        <WideDiagram kind={kind} d={d} />
        <PhoneDiagram d={d} />
      </div>
      <figcaption className="border-t border-[var(--fig-line)] px-4 py-3 text-[12.5px] leading-relaxed text-[var(--fig-sub)] sm:px-5">
        <span className="font-medium text-[var(--fig-text)]">Figure {figureNumber}.</span> {caption}
      </figcaption>
    </figure>
  );
}
