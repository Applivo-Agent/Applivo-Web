"use client";
import React from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  width?: string;
  render?: (row: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField?: keyof T | ((row: T) => string);
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  totalItems?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  className?: string;
  stickyHeader?: boolean;
}

export function ProportionBar({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden max-w-[80px]">
        <div
          className="h-full bg-white/70 rounded-full transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="text-[11px] text-zinc-400 tabular-nums w-8 text-right">
        {clamped.toFixed(0)}%
      </span>
    </div>
  );
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyField = "id",
  sortKey,
  sortDirection,
  onSort,
  onRowClick,
  isLoading = false,
  emptyState,
  totalItems,
  currentPage = 1,
  pageSize = 25,
  onPageChange,
  className,
  stickyHeader = true,
}: DataTableProps<T>) {
  const getKey = (row: T, idx: number): string => {
    if (typeof keyField === "function") return keyField(row);
    return row[keyField] ? String(row[keyField]) : String(idx);
  };

  const totalPages = totalItems ? Math.max(1, Math.ceil(totalItems / pageSize)) : 1;
  const startItem = totalItems ? (currentPage - 1) * pageSize + 1 : 1;
  const endItem = totalItems ? Math.min(totalItems, currentPage * pageSize) : data.length;

  return (
    <div className={cn("w-full flex flex-col", className)}>
      <div className="w-full overflow-x-auto border border-[var(--app-border-strong)] rounded-lg bg-[var(--app-card)]">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead className={cn(stickyHeader && "sticky top-0 z-10 bg-[var(--sx-bg-161618)] border-b border-[var(--app-border)]")}>
            <tr>
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    style={col.width ? { width: col.width } : undefined}
                    className={cn(
                      "h-8 py-1 px-3.5 text-[11.5px] font-medium text-zinc-400 normal-case tracking-normal select-none whitespace-nowrap",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center",
                      col.sortable && "cursor-pointer hover:text-zinc-200"
                    )}
                    onClick={() => col.sortable && onSort?.(col.key)}
                  >
                    <div
                      className={cn(
                        "inline-flex items-center gap-1",
                        col.align === "right" && "justify-end w-full",
                        col.align === "center" && "justify-center w-full"
                      )}
                    >
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className="shrink-0 text-zinc-500">
                          {isSorted ? (
                            sortDirection === "asc" ? (
                              <ChevronUp className="w-3 h-3 text-zinc-200" />
                            ) : (
                              <ChevronDown className="w-3 h-3 text-zinc-200" />
                            )
                          ) : (
                            <ChevronsUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.04]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse h-9">
                  {columns.map((c) => (
                    <td key={c.key} className="py-2 px-3.5">
                      <div className="h-3.5 bg-zinc-800/60 rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-6 text-center text-zinc-500 text-[13px]">
                  {emptyState ?? "No data available."}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={getKey(row, idx)}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    "h-9 transition-colors duration-100 group",
                    onRowClick ? "cursor-pointer hover:bg-white/[0.03]" : "hover:bg-white/[0.015]"
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        "py-2 px-3.5 text-[13px] font-normal text-zinc-300 whitespace-nowrap",
                        col.align === "right" && "text-right tabular-nums",
                        col.align === "center" && "text-center"
                      )}
                    >
                      {col.render ? col.render(row, idx) : (row[col.key] as React.ReactNode) ?? "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalItems !== undefined && (
        <div className="flex items-center justify-between px-2 pt-2.5 text-[11.5px] text-zinc-500">
          <div>
            <span>
              Showing <span className="font-medium text-zinc-300">{startItem}–{endItem}</span> of{" "}
              <span className="font-medium text-zinc-300">{totalItems.toLocaleString()}</span> items
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage <= 1 || isLoading}
              onClick={() => onPageChange?.(currentPage - 1)}
              className="h-8 inline-flex items-center gap-1 px-2.5 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] disabled:opacity-40 text-zinc-300 text-[12px] font-medium transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <span className="px-1.5 font-medium text-zinc-400">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages || isLoading}
              onClick={() => onPageChange?.(currentPage + 1)}
              className="h-8 inline-flex items-center gap-1 px-2.5 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] hover:bg-[var(--sx-bg-202022)] disabled:opacity-40 text-zinc-300 text-[12px] font-medium transition-colors"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
