"use client";
import React, { useEffect, useId, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { api } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";

export interface PickedUser {
  id: string;
  email: string;
  full_name: string | null;
  plan: string | null;
  is_active: boolean;
}

const LIMIT = 8;

/** Search-as-you-type user picker: name, email or user ID. Focus shows the newest users; arrows and Enter choose. */
export function UserPicker({
  onPick,
  placeholder = "Find a user by name, email or ID…",
  className,
}: {
  onPick: (user: PickedUser) => void;
  placeholder?: string;
  className?: string;
}) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
      setActive(0);
    }, 200);
    return () => clearTimeout(timer);
  }, [text]);

  const q = useQuery({
    queryKey: ["admin-user-picker", query],
    queryFn: () =>
      api
        .get<{ items: PickedUser[] }>("/admin/users", { params: { search: query || undefined, page: 1, page_size: LIMIT } })
        .then((r) => r.data.items),
    enabled: open,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const users = q.data ?? [];
  // Enter must never pick from the previous search while the new one is still on its way.
  const settled = query === text.trim() && !q.isFetching && !q.isPlaceholderData;

  const pick = (user: PickedUser) => {
    setOpen(false);
    setText("");
    setQuery("");
    onPick(user);
  };

  return (
    <div
      className={cn("relative", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 text-zinc-500" aria-hidden />
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={placeholder}
        autoComplete="off"
        spellCheck={false}
        value={text}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(i + 1, Math.max(users.length - 1, 0)));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (open && settled && users[active]) pick(users[active]);
          } else if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
          }
        }}
        className="w-full h-8 pl-7 pr-7 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] text-[12.5px] text-white placeholder:text-zinc-500 outline-none focus:border-zinc-500"
      />
      {open && q.isFetching && <Loader2 className="absolute right-2 top-2.5 h-3 w-3 animate-spin text-zinc-500" aria-label="Searching" />}

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-9 z-50 max-h-72 min-w-[260px] overflow-y-auto rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.12))] bg-[var(--app-card)] p-1 shadow-2xl"
        >
          {users.map((u, i) => (
            <li key={u.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(u)}
                className={cn("w-full flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left", i === active && "bg-white/[0.08]")}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] text-white">{u.full_name || u.email}</span>
                  <span className="block truncate text-[11px] text-zinc-500">{u.email}</span>
                </span>
                <span className="shrink-0 text-[11px] text-zinc-500">{u.is_active ? (u.plan ? u.plan.toLowerCase() : "no plan") : "deactivated"}</span>
              </button>
            </li>
          ))}
          {q.isError ? (
            <li className="px-2.5 py-2 text-[12px] text-rose-400">{getErrorMessage(q.error, "User search failed")}</li>
          ) : users.length === 0 ? (
            <li className="px-2.5 py-2 text-[12px] text-zinc-500">{q.isFetching || query !== text.trim() ? "Searching…" : "No users match"}</li>
          ) : null}
        </ul>
      )}
    </div>
  );
}
