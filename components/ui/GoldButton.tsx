"use client";

import React, { forwardRef } from "react";
import Link from "next/link";

export interface GoldButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  fullWidth?: boolean;
  testId?: string;
}

/**
 * Primary conversion CTA — filled `--gold` (#C9A24B) with `--night-deep` (#061222) text.
 * Strictly square corners (border-radius: 0), zero drop shadow.
 * Reserve for a single primary action per viewport screen.
 */
export const GoldButton = forwardRef<HTMLElement, GoldButtonProps>(
  function GoldButton(
    {
      children,
      href,
      onClick,
      external = false,
      type = "button",
      disabled = false,
      className = "",
      ariaLabel,
      fullWidth = false,
      testId,
    },
    ref,
  ) {
    const classes = [
      "group relative inline-flex min-h-[44px] items-center justify-center gap-2.5 overflow-hidden",
      "rounded-none border border-gold bg-gold px-6 py-3 text-night-deep",
      "font-mono text-[11px] font-medium uppercase leading-none tracking-[0.18em]",
      "transition-[background-color,color,border-color,transform] duration-200 ease-out",
      "hover:bg-cream hover:border-cream hover:text-night-deep hover:-translate-y-px",
      "active:translate-y-0",
      "focus-visible:outline-1 focus-visible:outline-cream focus-visible:outline-offset-2",
      fullWidth ? "w-full" : "",
      disabled ? "pointer-events-none opacity-45" : "cursor-pointer",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const inner = (
      <>
        <span className="relative z-10 whitespace-nowrap">{children}</span>
        <span
          aria-hidden="true"
          className="relative z-10 inline-block text-[12px] leading-none transition-transform duration-200 ease-out group-hover:translate-x-[3px]"
        >
          →
        </span>
      </>
    );

    if (href) {
      const isExt =
        external ||
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:");

      if (isExt) {
        return (
          <a
            ref={ref as React.Ref<HTMLAnchorElement>}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            onClick={onClick}
            className={classes}
            aria-label={ariaLabel}
            data-testid={testId}
            data-cursor="cta"
          >
            {inner}
          </a>
        );
      }

      return (
        <Link
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          onClick={onClick}
          className={classes}
          aria-label={ariaLabel}
          data-testid={testId}
          data-cursor="cta"
        >
          {inner}
        </Link>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={classes}
        aria-label={ariaLabel}
        data-testid={testId}
        data-cursor="cta"
      >
        {inner}
      </button>
    );
  },
);

export default GoldButton;
