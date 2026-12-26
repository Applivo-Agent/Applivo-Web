import { Block, DocArticle, h2, ol, p, slugify } from "../types";

/* A personal note by Sudharsan, in his own voice. Facts come from him (studies, interests, the three internships) or from the product as it is
 * today. No company, country, date or number may be added here without him. Layout: components/docs/creators-note.tsx. */
export type Part = { p: string } | { quote: string } | { steps: string[] } | { lessons: { lead: string; text: string }[] };
export interface StorySection { heading: string; parts: Part[] }

export const STORY: StorySection[] = [
  {
    heading: "A little about me",
    parts: [
      { p: "Hi, I'm Sudharsan Selvaraj. I'm an undergraduate in Computer Science and Engineering, doing a B.Tech with Honours in Quantum Computation." },
      { p: "Outside my courses, I keep coming back to the same few things: AI engineering, agentic systems and automation. What interests me most is the practical side. I like software that takes a dull job off someone's hands and then gets out of the way." },
      { p: "Applivo is my attempt at building something like that. This note is about why." },
    ],
  },
  {
    heading: "Where the problem started",
    parts: [
      { p: "It started with internship applications." },
      { p: "If you're a student or a fresh graduate, you know the routine. You look for an internship that fits. You open one listing, then another, then ten more. You read each description to work out whether you should even apply." },
      { p: "Then comes the form. Name, college, degree, year, skills. The same details you typed into the last one. You attach your resume again. You answer why you should be hired, in words that have to sound right for this company and not the previous one. And when it's sent, you write it down somewhere, because in two weeks you won't remember where you applied." },
      { p: "None of these steps is hard. That's what bothered me. The work was easy, it was endless, and I wasn't getting better at anything by doing it." },
      { p: "I wanted to spend that time learning, building projects and becoming a better engineer. Too much of it was going into filling in the same form again." },
    ],
  },
  {
    heading: "The idea behind Applivo",
    parts: [
      { p: "So I started asking myself a question." },
      { quote: "What if I could automate the repetitive parts of applying for internships without removing the applicant from the decision-making process?" },
      { p: "The second half of that question matters as much as the first. Sending more applications is easy to automate. Sending ones that are still yours is the harder problem, and the more interesting one." },
      { p: "Applivo grew around the steps I kept repeating:" },
      {
        steps: [
          "Find internships that could be relevant.",
          "Read the description and work out what the role really asks for.",
          "Compare that with my resume.",
          "Prepare answers from my own experience.",
          "Fill in the form and attach the resume.",
          "Keep track of what was sent.",
        ],
      },
      { p: "It doesn't do all of this everywhere. Applivo works most completely on Internshala. On other job sites it helps with parts of the process, and sites change. CAPTCHAs, tests and sign-ins are left to you, on purpose." },
      { p: "The idea underneath is simple. Technology should take care of the repetitive work, so people can put their attention into their skills, their projects and their careers." },
    ],
  },
  {
    heading: "I became my own first user",
    parts: [
      { p: "I didn't want to build one more tool that I'd never use myself. So I used Applivo for my own internship applications." },
      { quote: "Building a product is one thing. Depending on it for your own opportunities is another." },
      { p: "I wanted to go through the same workflow, the same application forms and the same frustrations as any other student using it. A limitation looks very different when it stands between you and an application you care about. And an answer that sounds slightly off isn't a small bug when your own name is on it." },
      { p: "My journey so far includes three international internships that I found through Internshala, using Applivo's auto-apply workflow." },
      { p: "I'm proud of that, and I want to be careful with it. It's my experience, not a promise. Applivo can help you find a role and send a good application. It can't decide who gets selected, and I'd be suspicious of any tool that says it can." },
    ],
  },
  {
    heading: "What I learned",
    parts: [
      { p: "Building Applivo and relying on it changed how I think about software. A few things stayed with me." },
      {
        lessons: [
          { lead: "Start from a real problem.", text: "It's tempting to add a feature because it would be fun to build. The better question was always whether it removes a step I'm tired of repeating." },
          { lead: "Reliable beats impressive.", text: "An AI demo only has to work once. An application form has to work every time, on a slow connection, with a question nobody expected. Most of the effort goes into that, and nobody sees it when it works." },
          { lead: "The applicant stays in charge.", text: "You can check every form before it goes out. If you want Applivo to submit for you, you have to allow it. It's off until you do." },
          { lead: "Automation needs brakes.", text: "Daily limits, a stop button, and the sense to pause when something is unclear are not obstacles to automation. They're what makes it safe to use." },
          { lead: "Answers have to be honest.", text: "AI can make anyone sound experienced. That helps nobody, least of all the person who has to sit in the interview. Answers should come from what you've actually done, and you should read them before you rely on them." },
          { lead: "If it's for students, it has to work for students.", text: "That means clear words, a price that's within reach, and being useful on the first day, not after a week of setup." },
        ],
      },
    ],
  },
  {
    heading: "What I want Applivo to become",
    parts: [
      { p: "I want Applivo to help students, fresh graduates and people early in their careers spend less time on repetitive application work, and more time on the skills that make them valuable." },
      { p: "There are plenty of job boards. I'm not trying to build another one. What I'd like to build is a career assistant you can depend on: one that knows your work, tells you honestly where you fit, and takes care of the paperwork in between." },
      { p: "It isn't there yet. There are job sites it should handle better and answers it should write better. That's the work I'm looking forward to." },
    ],
  },
  {
    heading: "One last thing",
    parts: [
      { p: "Applivo started as a solution to a problem I had myself. It's still changing, and I'm still building it for the reason I started: to make the path from learning to opportunity a little less complicated." },
      { p: "If you're somewhere on that path right now, I hope it gives you some of your time back." },
    ],
  },
];

export const FOLLOW_HEADING = "Follow my journey";

const toBlocks = (part: Part): Block[] =>
  "p" in part ? [p(part.p)]
  : "quote" in part ? [p(`"${part.quote}"`)]
  : "steps" in part ? [ol(...part.steps)]
  : part.lessons.map((l) => p(`**${l.lead}** ${l.text}`));

/** The same text as ordinary docs blocks, for the search, the table of contents and "Copy page". */
export const creatorsNote: DocArticle = {
  slug: "creators-note",
  group: "resources",
  title: "Why I built Applivo",
  description: "A personal note about building something I wish I had when I started applying.",
  blocks: STORY.flatMap((s) => [h2(s.heading), ...s.parts.flatMap(toBlocks)]),
  ownPage: true,
};

export const sectionId = (heading: string) => slugify(heading);

export const minutesToRead = Math.max(1, Math.round(creatorsNote.blocks.map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : "")).join(" ").split(/\s+/).length / 220));
