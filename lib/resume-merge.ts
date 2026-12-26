/**
 * Putting what a resume says into a profile that already has entries.
 *
 * The same job is often written a little differently ("Hooman Digital LLP" and "Hooman Digital LLP, Kolkata"), and an earlier reading may have cut one
 * project into pieces. Such entries are the SAME thing and are replaced by the new reading; everything else the user saved stays.
 */
export type Entry = Record<string, unknown>;

const text = (v: unknown) => String(v ?? "").toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9+#]+/g, " ").trim();
const words = (v: unknown) => text(v).split(" ").filter(Boolean);
const list = (v: unknown): Entry[] => (Array.isArray(v) ? v.filter((e): e is Entry => !!e && typeof e === "object") : []);
/** "acme" and "acme pune" are one name; "acme" and "acmeville" are not. */
const sameName = (a: unknown, b: unknown) => {
  const [x, y] = [words(a), words(b)].sort((p, q) => p.length - q.length);
  return x.length > 0 && x.every((w, i) => y[i] === w);
};
const month = (v: unknown) => String(v ?? "").slice(0, 7);

const sameJob = (a: Entry, b: Entry) => {
  if (!sameName(a.company, b.company)) return false;
  const [s, t] = [month(a.start_date ?? a.start), month(b.start_date ?? b.start)];
  return s && t ? s === t && (sameName(a.title, b.title) || !text(a.title) || !text(b.title)) : sameName(a.title, b.title);
};

const sameDegree = (a: Entry, b: Entry) => {
  const field = (e: Entry) => text(e.field ?? e.field_of_study);
  const plain = (e: Entry) => text(e.degree) + "|" + field(e);
  if (!text(a.institution) || !text(b.institution)) {                 // a degree without a college is the leftover of a poor reading
    return sameName(a.degree, b.degree) && (!field(a) || !field(b) || field(a) === field(b));
  }
  return sameName(a.institution, b.institution) && plain(a) === plain(b);
};

const projectName = (e: Entry) => e.name || e.title;
/** The same name, or a saved piece whose name or text stands inside the new, whole entry. */
const sameProject = (found: Entry, saved: Entry) => {
  if (text(projectName(found)) === text(projectName(saved))) return true;
  const whole = ` ${text(`${projectName(found)} ${found.description ?? ""}`)} `;
  return [text(projectName(saved)), text(saved.description)].some((p) => p.split(" ").length >= 2 && p.length >= 12 && whole.includes(` ${p} `));
};

const empty = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
/** The new reading, plus what only the saved entry knows (a link, a grade or a note the user added). */
const complete = (f: Entry, s: Entry | undefined): Entry =>
  s ? { ...f, ...Object.fromEntries(Object.entries(s).filter(([k, v]) => empty(f[k]) && !empty(v))) } : f;

const merge = (found: unknown, saved: unknown, same: (f: Entry, s: Entry) => boolean, source = same): Entry[] => {
  const fresh = list(found).filter((e, i, all) => !all.slice(0, i).some((x) => same(x, e)));
  const old = list(saved);
  return [...fresh.map((f) => complete(f, old.find((s) => source(f, s)))), ...old.filter((s) => !fresh.some((f) => same(f, s)))];
};

export const mergeExperience = (found: unknown, saved: unknown) => merge(found, saved, sameJob);
export const mergeEducation = (found: unknown, saved: unknown) => merge(found, saved, sameDegree);
/** Certificates, awards, publications: the same name is the same thing. */
export const mergeNamed = (found: unknown, saved: unknown) => {
  const objects = Array.isArray(saved) ? saved.map((s) => (typeof s === "string" ? { name: s } : s)) : saved;
  return merge(found, objects, (f, s) => sameName(f.name ?? f.title, s.name ?? s.title));
};
export const mergeProjects = (found: unknown, saved: unknown) =>
  merge(list(found).map((p) => ({ ...p, name: projectName(p) })), saved, sameProject,
    (f, s) => text(projectName(f)) === text(projectName(s)));       // a cut-off piece has nothing worth keeping
