import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, CornerDownLeft } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { fetchCompanies } from "../services/ApiDataService";
import { searchUiCatalog, packEnabledOnCompany } from "../config/uiSearchCatalog";
import { getBrandedCompanyId, ensureBrandedCompany } from "../utils/tenantCompanies";

/**
 * Company-gated UI finder (Cybernetic Admin pack: ui_search).
 * Type "roster" → pick Roster from the dropdown → jumps to that screen.
 */
export default function UiQuickSearch({ onNavigate }) {
  const auth = useAuth() || {};
  const hasPermission = auth.hasPermission || (() => true);
  const [enabled, setEnabled] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await ensureBrandedCompany();
        const rows = await fetchCompanies();
        const list = Array.isArray(rows) ? rows : rows?.data || [];
        const brandedId = getBrandedCompanyId();
        const scoped = brandedId
          ? list.filter((c) => Number(c.id) === Number(brandedId))
          : list;
        const check = scoped.length ? scoped : list;
        const on = check.some((c) => packEnabledOnCompany(c, "ui_search"));
        if (!cancelled) setEnabled(on);
      } catch {
        if (!cancelled) setEnabled(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(
    () => (query.trim() ? searchUiCatalog(query, { hasPermission }) : []),
    [query, hasPermission]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if (!enabled) return;
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);

  if (!enabled) return null;

  const go = (item) => {
    if (!item?.id) return;
    if (typeof onNavigate === "function") {
      onNavigate(item.id);
    } else {
      window.dispatchEvent(new CustomEvent("hr:navigate", { detail: item.id }));
    }
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
    }
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[activeIndex] || results[0]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative w-44 sm:w-64 md:w-80" ref={rootRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Find a page… (roster)"
          className="w-full rounded-xl border border-slate-200 bg-white/90 pl-9 pr-12 py-2 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-teal)]/40"
          aria-label="Search HR screens"
          autoComplete="off"
        />
        <kbd className="hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 border border-slate-200 rounded px-1.5 py-0.5 bg-slate-50">
          Ctrl K
        </kbd>
      </div>

      {open && query.trim() && (
        <div className="absolute right-0 left-0 mt-1 z-50 max-h-80 overflow-auto rounded-xl border border-slate-200 bg-white shadow-xl">
          {results.length === 0 ? (
            <div className="px-3 py-4 text-sm text-slate-500">No matching screens.</div>
          ) : (
            <ul className="py-1">
              {results.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => go(item)}
                    className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 ${
                      idx === activeIndex ? "bg-teal-50" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{item.name}</div>
                      <div className="text-xs text-slate-500">{item.group}</div>
                    </div>
                    {idx === activeIndex && (
                      <CornerDownLeft className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
