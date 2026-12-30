"use client";

import React, { forwardRef } from "react";
import Link from "next/link";

export interface BracketLinkProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  active?: boolean;
  external?: boolean;
  tone?: "light" | "dark" | "gold";
  className?: string;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  testId?: string;
}

function isExternalHref(href: string, external?: boolean): boolean {
  if (external) return true;
  return (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  );
}

/**
 * Architectural bracketed navigation link / action: `[ Label ]`.
 * Brackets tighten gently inward on hover and keyboard focus.
 * Strictly square corners and >= 44px touch target on mobile.
 */
export const BracketLink = forwardRef<HTMLElement, BracketLinkProps>(
  function BracketLink(
    {
      children,
      href,
      onClick,
      active = false,
      external = false,
      tone = "light",
      className = "",
      ariaLabel,
      ariaExpanded,
      ariaControls,
      type = "button",
      disabled = false,
      testId,
    },
    ref,
  ) {
    const toneClass = active
      ? "text-gold"
      : tone === "dark"
        ? "text-ink/85 hover:text-gold"
        : tone === "gold"
          ? "text-gold hover:text-cream"
          : "text-cream/90 hover:text-gold";

    const bracketToneClass =
      tone === "dark"
        ? "text-ink/45 group-hover:text-gold group-focus-visible:text-gold"
        : "text-cream/45 group-hover:text-gold group-focus-visible:text-gold";

    const baseClasses = [
      "group relative inline-flex min-h-[44px] items-center justify-center gap-1.5",
      "rounded-none px-1 py-2",
      "font-mono text-[11px] uppercase leading-none tracking-[0.18em]",
      "transition-colors duration-200 ease-out",
      toneClass,
      "focus-visible:outline-1 focus-visible:outline-gold focus-visible:outline-offset-2",
      disabled ? "pointer-events-none opacity-40" : "cursor-pointer",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const content = (
      <>
        <span
          aria-hidden="true"
          className={`inline-block transition-transform duration-200 ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px] ${bracketToneClass}`}
        >
          [
        </span>
        {active && (
          <span
            aria-hidden="true"
            className="inline-block h-[4px] w-[4px] shrink-0 bg-gold"
          />
        )}
        <span className="whitespace-nowrap">{children}</span>
        <span
          aria-hidden="true"
          className={`inline-block transition-transform duration-200 ease-out group-hover:-translate-x-[3px] group-focus-visible:-translate-x-[3px] ${bracketToneClass}`}
        >
          ]
        </span>
      </>
    );

    if (href) {
      if (isExternalHref(href, external)) {
        return (
          <a
            ref={ref as React.Ref<HTMLAnchorElement>}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            onClick={onClick}
            className={baseClasses}
            aria-label={ariaLabel}
            aria-current={active ? "page" : undefined}
            data-testid={testId}
            data-cursor="link"
          >
            {content}
          </a>
        );
      }

      return (
        <Link
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          onClick={onClick}
          className={baseClasses}
          aria-label={ariaLabel}
          aria-current={active ? "page" : undefined}
          data-testid={testId}
          data-cursor="link"
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={baseClasses}
        aria-label={ariaLabel}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        data-testid={testId}
        data-cursor="link"
      >
        {content}
      </button>
    );
  },
);

export default BracketLink;
