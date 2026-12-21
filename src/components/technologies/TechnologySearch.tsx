"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";

type TechnologySearchProps = {
  /** Id do contêiner da lista cujos itens (`li[data-technology]`) a busca esconde. */
  listId: string;
  /** Cada tecnologia com os rótulos de contexto (projetos e Experience) que também a encontram. */
  entries: readonly { name: string; terms: readonly string[] }[];
  labels: {
    label: string;
    placeholder: string;
    clear: string;
    suggestions: string;
    showing: string;
    of: string;
    empty: string;
  };
};

const MAX_SUGGESTIONS = 6;

/** Minúsculas, sem acentos; `compact` ainda remove pontuação ("Node.js" = "nodejs"). */
function normalize(value: string, compact = false) {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  return compact ? base.replace(/[^a-z0-9#+]/g, "") : base;
}

function matches(name: string, query: string) {
  const q = normalize(query);
  if (!q) return true;
  return (
    normalize(name).includes(q) ||
    normalize(name, true).includes(normalize(query, true))
  );
}

/**
 * Busca de tecnologias com autocomplete (padrão combobox com lista). A lista
 * completa é renderizada no servidor; esta barra só existe com JavaScript e
 * esconde com `hidden` os itens e as categorias sem resultado, como o filtro
 * do AI Lab. Sem consulta, nada fica escondido.
 */
export function TechnologySearch({
  listId,
  entries,
  labels,
}: TechnologySearchProps) {
  const id = useId();
  const listboxId = `${id}-listbox`;
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => setMounted(true), []);

  const names = useMemo(() => entries.map((entry) => entry.name), [entries]);

  // Nomes das tecnologias que combinam com a consulta, direto ou pelo contexto.
  const found = useMemo(
    () =>
      entries
        .filter(
          (entry) =>
            matches(entry.name, query) ||
            entry.terms.some((term) => matches(term, query)),
        )
        .map((entry) => entry.name),
    [entries, query],
  );

  const suggestions = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    const nameHits = names.filter((name) => matches(name, query));
    const starts = nameHits.filter((name) => normalize(name).startsWith(q));
    const rest = nameHits.filter((name) => !starts.includes(name));
    // Projetos e Experience também viram sugestão, depois das tecnologias.
    const terms = [...new Set(entries.flatMap((entry) => entry.terms))].filter(
      (term) => !names.includes(term) && matches(term, query),
    );
    return [...starts, ...rest, ...terms].slice(0, MAX_SUGGESTIONS);
  }, [entries, names, query]);

  useEffect(() => {
    const list = document.getElementById(listId);
    if (!list) return;

    const visible = new Set(found);
    for (const item of list.querySelectorAll<HTMLElement>(
      "li[data-technology]",
    )) {
      item.hidden = !visible.has(item.dataset.technology ?? "");
    }
    for (const section of list.querySelectorAll<HTMLElement>(
      ":scope > section",
    )) {
      section.hidden = !section.querySelector(
        "li[data-technology]:not([hidden])",
      );
    }
  }, [found, listId]);

  if (!mounted) return null;

  const showList = open && suggestions.length > 0;
  const select = (name: string) => {
    setQuery(name);
    setOpen(false);
    setActive(-1);
  };

  return (
    <div className="mb-12 max-w-[30rem] md:mb-16">
      <div className="relative">
        <input
          type="text"
          role="combobox"
          aria-label={labels.label}
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && active >= 0 ? `${id}-option-${active}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          placeholder={labels.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && suggestions.length > 0) {
              event.preventDefault();
              setOpen(true);
              setActive((current) => (current + 1) % suggestions.length);
            } else if (event.key === "ArrowUp" && suggestions.length > 0) {
              event.preventDefault();
              setOpen(true);
              setActive((current) =>
                current <= 0 ? suggestions.length - 1 : current - 1,
              );
            } else if (event.key === "Enter" && showList && active >= 0) {
              event.preventDefault();
              select(suggestions[active] ?? query);
            } else if (event.key === "Escape") {
              if (open) setOpen(false);
              else setQuery("");
            }
          }}
          className="min-h-11 w-full rounded-full border border-border bg-transparent px-5 pr-12 text-body text-foreground placeholder:text-muted transition-colors duration-(--duration-fast) ease-standard hover:border-muted focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        {query ? (
          <button
            type="button"
            aria-label={labels.clear}
            onClick={() => {
              setQuery("");
              setActive(-1);
            }}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-full text-muted transition-colors duration-(--duration-fast) ease-standard hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </button>
        ) : null}

        <div
          id={listboxId}
          role="listbox"
          aria-label={labels.suggestions}
          hidden={!showList}
          className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl border border-border bg-surface-elevated py-1"
        >
          {suggestions.map((name, index) => (
            <div
              key={name}
              id={`${id}-option-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === active}
              // mousedown evita que o blur do campo feche a lista antes do clique.
              onMouseDown={(event) => {
                event.preventDefault();
                select(name);
              }}
              className={cn(
                "cursor-pointer px-5 py-2 text-small",
                index === active
                  ? "bg-background text-foreground"
                  : "text-muted hover:text-foreground",
              )}
            >
              {name}
            </div>
          ))}
        </div>
      </div>

      <p role="status" className="mt-3 text-small text-muted">
        {query
          ? found.length > 0
            ? `${labels.showing} ${found.length} ${labels.of} ${names.length}`
            : labels.empty
          : null}
      </p>
    </div>
  );
}
