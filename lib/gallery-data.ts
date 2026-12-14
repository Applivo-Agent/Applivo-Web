/** Everything shown on /gallery. Media lives in public/gallery; LinkedIn posts load from LinkedIn only after a click. */
export type GalleryCategory = "Films" | "Posters" | "LinkedIn";

type Base = {
  id: string;
  category: GalleryCategory;
  title: string;
  description: string;
  /** Still shown before anything plays. */
  image: string;
  width: number;
  height: number;
  alt: string;
  /** Width in the sideways strip, in pixels. Mixed on purpose so the tops step up and down. */
  wallWidth: number;
};

export type GalleryFilm = Base & { kind: "film"; src: string; preview: string; duration: string; seconds: number };
export type GalleryPoster = Base & { kind: "poster"; link?: { label: string; href: string } };
export type GalleryLinkedIn = Base & { kind: "linkedin"; duration: string; embedUrl: string; postUrl: string };
export type GalleryItem = GalleryFilm | GalleryPoster | GalleryLinkedIn;

const linkedIn = (id: string) => ({
  embedUrl: `https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:${id}?compact=1`,
  postUrl: `https://www.linkedin.com/feed/update/urn:li:ugcPost:${id}/`,
});

export const FEATURED_FILM: GalleryFilm = {
  id: "launch-film",
  kind: "film",
  category: "Films",
  title: "Let’s end the loop",
  description: "The Applivo launch film. New company, same form, every day. Then one click.",
  image: "/gallery/launch-film.webp",
  width: 1920,
  height: 1080,
  wallWidth: 560,
  alt: "White and gold words on black: Let’s end the loop.",
  src: "/gallery/launch-film.mp4",
  preview: "/gallery/launch-film-preview.mp4",
  duration: "0:31",
  seconds: 31,
};

/** In the order they hang on the wall, left to right. */
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "still-applying-to-jobs",
    kind: "linkedin",
    category: "LinkedIn",
    title: "Still applying to jobs manually?",
    description: "Posted on LinkedIn.",
    image: "/gallery/linkedin-jobs.webp",
    width: 720,
    height: 1280,
    wallWidth: 268,
    alt: "A presenter walking down a corridor, talking to the camera.",
    duration: "0:53",
    ...linkedIn("7456223982023757825"),
  },
  {
    id: "applivo-for-chrome",
    kind: "film",
    category: "Films",
    title: "Applivo for Chrome",
    description: "The extension finding a job, writing the answers and tracking the application.",
    image: "/gallery/applivo-for-chrome.webp",
    width: 1440,
    height: 1080,
    wallWidth: 440,
    alt: "The Applivo extension open in a Chrome window, showing matched jobs.",
    src: "/docs/videos/applivo-auto-apply.mp4",
    preview: "/gallery/applivo-for-chrome-preview.mp4",
    duration: "0:46",
    seconds: 46,
  },
  {
    id: "application-loop",
    kind: "poster",
    category: "Posters",
    title: "Apply. Repeat. Repeat. Repeat?",
    description: "The Application Loop. A3 poster.",
    image: "/gallery/poster-application-loop.webp",
    width: 1400,
    height: 1980,
    wallWidth: 316,
    alt: "Poster in black and coral with the words: Apply. Repeat. Repeat. Repeat?",
  },
  {
    id: "intro",
    kind: "film",
    category: "Films",
    title: "Applivo in 23 seconds",
    description: "What it does, one line at a time.",
    image: "/gallery/intro.webp",
    width: 1920,
    height: 1080,
    wallWidth: 470,
    alt: "Black words on white: It applies to jobs for you.",
    src: "/gallery/intro.mp4",
    preview: "/gallery/intro-preview.mp4",
    duration: "0:23",
    seconds: 23,
  },
  {
    id: "launch-reel",
    kind: "film",
    category: "Films",
    title: "Let’s end the loop, vertical",
    description: "The launch film, rebuilt for phones.",
    image: "/gallery/launch-reel.webp",
    width: 1080,
    height: 1920,
    wallWidth: 262,
    alt: "A tall browser window with an internship form under the words: Every day, all over again.",
    src: "/gallery/launch-reel.mp4",
    preview: "/gallery/launch-reel-preview.mp4",
    duration: "0:31",
    seconds: 31,
  },
  {
    id: "logo",
    kind: "film",
    category: "Films",
    title: "The mark",
    description: "The Applivo logo, in motion.",
    image: "/gallery/logo.webp",
    width: 1600,
    height: 900,
    wallWidth: 390,
    alt: "The Applivo logo and name on white.",
    src: "/gallery/logo.mp4",
    preview: "/gallery/logo-preview.mp4",
    duration: "0:06",
    seconds: 6,
  },
  {
    id: "free-trial",
    kind: "poster",
    category: "Posters",
    title: "₹0 for 7 days",
    description: "Free trial. A3 poster.",
    image: "/gallery/poster-free-trial.webp",
    width: 1400,
    height: 1980,
    wallWidth: 272,
    alt: "Poster with ₹199 crossed out in orange and the words: ₹0 for 7 days.",
    link: { label: "See plans", href: "/pricing" },
  },
  {
    id: "still-applying-to-internships",
    kind: "linkedin",
    category: "LinkedIn",
    title: "Still applying to internships manually?",
    description: "Posted on LinkedIn.",
    image: "/gallery/linkedin-internships.webp",
    width: 720,
    height: 1280,
    wallWidth: 232,
    alt: "A presenter filming themself in a bright, empty room.",
    duration: "0:40",
    ...linkedIn("7457824759087718400"),
  },
  {
    id: "refer-and-earn",
    kind: "poster",
    category: "Posters",
    title: "Here’s my link",
    description: "Refer and earn. A3 poster.",
    image: "/gallery/poster-refer.webp",
    width: 1400,
    height: 1980,
    wallWidth: 300,
    alt: "Poster with two chat bubbles and the words: Earn up to ₹200.",
    link: { label: "Get your link", href: "/refer" },
  },
];
