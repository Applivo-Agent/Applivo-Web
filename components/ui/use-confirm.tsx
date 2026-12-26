"use client";

import { useCallback, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/settings/controls";

interface Question { title: string; description: string; confirmLabel: string; destructive?: boolean }

/** `const [ask, dialog] = useConfirm()`: `await ask({...})` in place of the browser's own confirm box, and render `{dialog}` once. */
export function useConfirm(): [(q: Question) => Promise<boolean>, React.ReactNode] {
  const [question, setQuestion] = useState<Question | null>(null);
  const answer = useRef<(yes: boolean) => void>(() => {});
  const ask = useCallback((q: Question) => new Promise<boolean>((resolve) => { answer.current = resolve; setQuestion(q); }), []);
  const close = (yes: boolean) => { setQuestion(null); answer.current(yes); };
  return [ask, question && (
    <ConfirmDialog open onOpenChange={(open) => { if (!open) close(false); }} onConfirm={() => close(true)}
      title={question.title} description={question.description} confirmLabel={question.confirmLabel} destructive={question.destructive} />
  )];
}
