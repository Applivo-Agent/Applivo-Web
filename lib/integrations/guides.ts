/**
 * Plain-language, user-facing copy for each connection's detail page.
 * Kept in step with app/services/integrations/catalog.py: describe only what
 * the backend actually does.
 */
export interface IntegrationGuide {
  /** How this connection helps an Applivo job search. */
  uses: string[];
  /** Steps the user takes inside Applivo. */
  steps: string[];
  /** What Applivo can and cannot do with the account. */
  privacy: string[];
}

const WEBHOOK = (tool: string, where: string): IntegrationGuide => ({
  uses: [
    `Start a ${tool} workflow when Applivo finds a new job match`,
    `React to application updates, such as Applied, Interview or Rejected`,
    `Push interview events into the other tools you run through ${tool}`,
  ],
  steps: [
    `In ${tool}, create a workflow that starts with ${where} and copy its URL`,
    "Choose Configure here and paste the URL",
    "Pick which Applivo events should be sent, then save",
  ],
  privacy: [
    "Every request is signed (HMAC-SHA256) so you can verify it came from Applivo",
    "Failed deliveries are retried a limited number of times and shown in the delivery history",
    "Pause or remove the endpoint at any time",
  ],
});

export const INTEGRATION_GUIDES: Record<string, IntegrationGuide> = {
  google_drive: {
    uses: [
      "Import a resume you already keep in Drive instead of uploading it again",
      "Save tailored resumes and cover letters back to Drive",
      "Google Docs are converted to PDF automatically on import",
    ],
    steps: [
      "Choose Connect and sign in with Google",
      "Pick the files you want Applivo to use",
      "Open Resumes to import or export documents",
    ],
    privacy: [
      "Applivo only sees files you pick (drive.file access), not your whole Drive",
      "PDFs up to 10 MB are accepted",
    ],
  },
  gmail: {
    uses: [
      "Spot recruiter replies to the applications Applivo sent for you",
      "Sort replies into interview, rejection, offer or assessment",
      "Suggest tracker updates so Applications stays current",
    ],
    steps: [
      "Choose Connect and sign in with Google",
      "Review the suggested updates Applivo finds",
      "Press Apply on the ones you agree with",
    ],
    privacy: [
      "Read-only: Applivo never sends, deletes or changes mail",
      "Your tracker only changes after you press Apply",
      "Email content is not stored",
    ],
  },
  google_calendar: {
    uses: [
      "Add confirmed interviews to your calendar",
      "Get reminders to follow up on applications",
      "Times follow your own timezone",
    ],
    steps: [
      "Choose Connect and sign in with Google",
      "Open an interview or follow-up and add it to your calendar",
    ],
    privacy: [
      "Applivo only creates events for interviews and follow-ups you confirm",
      "Duplicate events are prevented",
    ],
  },
  github: {
    uses: [
      "Choose projects to back up the skills on your profile",
      "Turn repository details into short project summaries for applications",
      "Prepare for technical interviews with your own work at hand",
    ],
    steps: [
      "Choose Connect and sign in with GitHub",
      "Select the public repositories you want Applivo to use",
    ],
    privacy: [
      "Read-only access to your public profile (read:user)",
      "Only the repositories you select are used",
    ],
  },
  notion: {
    uses: [
      "Keep a copy of your saved jobs and applications in a Notion database",
      "Choose which Applivo fields map to which Notion columns",
      "Sync on demand or automatically in the background",
    ],
    steps: [
      "Choose Set up, then connect your Notion workspace",
      "Pick the database Applivo should write to",
      "Map the fields and run the first sync",
    ],
    privacy: [
      "Applivo only writes to the database you choose",
      "Re-running a sync updates rows instead of duplicating them",
    ],
  },
  slack: {
    uses: [
      "Get new high-match jobs in a Slack channel",
      "Hear when an auto-apply run finishes",
      "Get interview and follow-up reminders",
    ],
    steps: [
      "Choose Set up and pick a Slack channel",
      "Turn on the alerts you want",
    ],
    privacy: [
      "Applivo only posts to the channel you choose",
      "Each alert type can be turned off on its own",
    ],
  },
  telegram: {
    uses: [
      "Get high-match job alerts on your phone",
      "Receive a summary after each application run",
      "Get interview and follow-up reminders",
    ],
    steps: [
      "Choose Connect to open the Applivo bot in Telegram",
      "Press Start in Telegram to link your account",
      "Choose which alerts you want under Email & Telegram preferences",
    ],
    privacy: [
      "Your account is linked securely through the Applivo bot",
      "Stop alerts at any time by disconnecting here",
    ],
  },
  calendly: {
    uses: [
      "Match Calendly bookings to the right application",
      "Track new interviews and cancellations automatically",
      "Match unclear bookings yourself in one step",
    ],
    steps: [
      "Choose Set up and sign in with Calendly",
      "Applivo starts tracking new bookings from then on",
    ],
    privacy: [
      "Applivo reads scheduling events, it does not book or cancel them",
    ],
  },
  zapier: WEBHOOK("Zapier", "a Catch Hook trigger"),
  make: WEBHOOK("Make", "a Custom Webhook module"),
  n8n: WEBHOOK("n8n", "a Webhook node"),
  linkedin_manual: {
    uses: [
      "Check how well a LinkedIn job matches your resume",
      "Draft a tailored resume and cover letter for it",
      "Keep the application in your Applivo tracker",
    ],
    steps: [
      "Save the LinkedIn job in Applivo",
      "Generate the tailored documents",
      "Apply on LinkedIn yourself, then mark it Applied",
    ],
    privacy: [
      "Applivo does not sign in to LinkedIn or apply there for you",
      "Auto-apply is available only on supported platforms such as Internshala",
    ],
  },
  indeed_manual: {
    uses: [
      "See which requirements of an Indeed job you meet and which you miss",
      "Draft tailored answers to its application questions",
      "Keep the application in your Applivo tracker",
    ],
    steps: [
      "Save the Indeed job in Applivo",
      "Generate the tailored answers",
      "Apply on Indeed yourself, then mark it Applied",
    ],
    privacy: [
      "Applivo does not sign in to Indeed or apply there for you",
      "Auto-apply is available only on supported platforms such as Internshala",
    ],
  },
};
