import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

interface SearchableSelectProps {
  label?: string;
  value: string;
  options: string[];
  placeholder?: string;
  searchPlaceholder?: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  value,
  options,
  placeholder = "Select...",
  searchPlaceholder = "Type to search...",
  onChange,
  required = false,
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    const onDocClick = (ev: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-xs font-medium text-[#4A5D50] dark:text-[#9CB0A3] mb-1">
          {label} {required ? "*" : ""}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] bg-white dark:bg-[#0D1611] text-sm min-h-[46px] flex items-center justify-between gap-2 text-left cursor-pointer hover:border-[#2D7A4D]"
        aria-expanded={open}
      >
        <span className={value ? "truncate text-[#142018] dark:text-[#ECF2ED]" : "truncate text-[#78887D]"}>
          {value || placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-[#5E7064] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full bg-white dark:bg-[#142019] rounded-xl border border-[#D4DBD0] dark:border-[#2C4235] shadow-xl overflow-hidden">
          <div className="p-2 border-b border-[#E2E6DC] dark:border-[#24382C] flex items-center gap-2">
            <Search className="w-4 h-4 text-[#5E7064] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full text-sm bg-transparent focus:outline-none text-[#142018] dark:text-[#ECF2ED]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-[#5E7064] hover:text-[#142018] dark:hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3.5 py-2.5 text-xs text-[#5E7064] dark:text-[#9CB0A3]">
                No matches found
              </li>
            ) : (
              filtered.map((opt) => {
                const selected = opt === value;
                return (
                  <li key={opt}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(opt);
                        setOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 text-sm text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        selected
                          ? "bg-[#EDF1E7] dark:bg-[#1F3A2B] text-[#143D29] dark:text-[#86EFAC] font-semibold"
                          : "hover:bg-[#F8F9F5] dark:hover:bg-[#1B2B22] text-[#142018] dark:text-[#ECF2ED]"
                      }`}
                    >
                      <span className="truncate">{opt}</span>
                      {selected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
