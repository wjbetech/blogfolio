import type { ReactNode } from "react";

type Props = {
  count: number;
  onToggle: (expanded: boolean) => void;
  children: ReactNode;
};

export default function BlogTocMobile({ count, onToggle, children }: Props) {
  return (
    <details
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="group rounded-xl border border-accent-100/15 bg-bg-200/40 open:bg-bg-200/60 transition-colors">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-headline [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-paragraph">Sections</span>
          <span className="rounded-full bg-bg-100 px-1.5 py-0.5 text-[11px] text-paragraph">{count}</span>
        </span>
        <span className="text-paragraph transition-transform group-open:rotate-180" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <nav aria-label="Table of contents" className="border-t border-accent-100/10 px-4 py-3">
        {children}
      </nav>
    </details>
  );
}
