/** What a resume upload may be. The server checks the same rules again and counts the pages (app/services/resume_extraction.py). */
import type { FileRejection } from "react-dropzone";

export const RESUME_MAX_PAGES = 5;
export const RESUME_MAX_BYTES = 10 * 1024 * 1024;
export const RESUME_RULE = `PDF or Word (.docx), up to ${RESUME_MAX_PAGES} pages`;
export const RESUME_ACCEPT = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
};

/** Why a file was not accepted, in words. */
export function resumeRejection(rejected?: FileRejection): string {
  return rejected?.errors[0]?.code === "file-too-large" ? "That file is over 10 MB." : `Choose a ${RESUME_RULE}.`;
}
