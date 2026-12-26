/**
 * What a connected account allowed, in plain words instead of the provider's technical names.
 * Nothing is hidden: a permission without its own sentence is still listed, built from its name.
 */
const SENTENCES: Record<string, string> = {
  "drive.file": "See and save only the files you use with Applivo",
  "calendar.events": "See, add and change events in your calendar",
  "gmail.readonly": "Read your mail, without sending, changing or deleting anything",
  openid: "See your name and email address",
  "userinfo.email": "See your name and email address",
  "userinfo.profile": "See your name and email address",
  "read:user": "Read your GitHub profile, without changing anything",
  "incoming-webhook": "Post alerts in the Slack channel you chose",
};

const words = (s: string) => s.replace(/[_.-]+/g, " ").trim();
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]);

export function permissionsInWords(granted?: string | null): string[] {
  const out = new Set<string>();
  const read: string[] = [];
  const write: string[] = [];
  for (const scope of new Set((granted ?? "").split(/[\s,]+/).filter(Boolean))) {
    const name = scope.replace(/^https:\/\/www\.googleapis\.com\/auth\//, "");
    const [thing, access] = name.split(":");
    if (SENTENCES[name]) out.add(SENTENCES[name]);
    else if (access === "read") read.push(words(thing));
    else if (access === "write") write.push(words(thing));
    else out.add(`Use: ${words(name.replace(/^https?:\/\//, ""))}`);
  }
  if (read.length) out.add(`See: ${list(read)}`);
  if (write.length) out.add(`Add and change: ${list(write)}`);
  return [...out];
}
