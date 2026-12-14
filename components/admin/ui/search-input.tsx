"use client";
import React, { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const SEARCH_DELAY_MS = 250;

/**
 * A search box that searches while you type. `value` is the applied search; `onSearch` fires once typing pauses,
 * at once on Enter, and with "" when cleared. A new `value` from outside (a link, a reset) replaces the text.
 */
export function SearchInput({
  value,
  onSearch,
  placeholder,
  label,
  icon = true,
  delay = SEARCH_DELAY_MS,
  className,
  inputClassName,
}: {
  value: string;
  onSearch: (next: string) => void;
  placeholder: string;
  label?: string;
  icon?: boolean;
  delay?: number;
  className?: string;
  inputClassName?: string;
}) {
  const [text, setText] = useState(value);
  const [emitted, setEmitted] = useState(value);
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value !== emitted) {
      setText(value);
      setEmitted(value);
    }
  }

  // Held in a ref so a parent that passes a new function on every render does not restart the pause.
  const search = useRef(onSearch);
  useEffect(() => {
    search.current = onSearch;
  });

  const emit = (next: string) => {
    if (next === emitted) return;
    setEmitted(next);
    search.current(next);
  };

  useEffect(() => {
    const next = text.trim();
    if (next === emitted) return;
    const timer = setTimeout(() => {
      setEmitted(next);
      search.current(next);
    }, delay);
    return () => clearTimeout(timer);
  }, [text, emitted, delay]);

  const clear = () => {
    setText("");
    emit("");
  };

  return (
    <div className={cn("relative min-w-0", className)}>
      {icon && <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" aria-hidden />}
      <input
        type="text"
        inputMode="search"
        autoComplete="off"
        spellCheck={false}
        value={text}
        aria-label={label ?? placeholder}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            emit(text.trim());
          } else if (e.key === "Escape" && text) {
            e.preventDefault();
            clear();
          }
        }}
        className={cn(
          "w-full h-8 pr-7 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-[13px] text-white placeholder:text-zinc-500 outline-none focus:border-zinc-500 transition-colors",
          icon ? "pl-8" : "pl-3",
          inputClassName
        )}
      />
      {text && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-200"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
