"use client";

import React, { forwardRef } from "react";
import Link from "next/link";

export interface CableLinkProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  external?: boolean;
  tone?: "light" | "dark" | "amber";
  className?: string;
  ariaLabel?: string;
  type?: "button" | "submit" | "reset";
}

/**
 * Signature Cafe Delhi's single unified text-button style,
 * inspired by a Signature Bridge stay cable:
 * a crisp thin line that tightens inward toward the centre on hover.
 */
export const CableLink = forwardRef<HTMLElement, CableLinkProps>(function CableLink(
  {
    children,
    href,
    onClick,
    external = false,
    tone = "light",
    className = "",
    ariaLabel,
    type = "button",
  },
  ref,
) {
  const toneClass =
    tone === "dark"
      ? "text-[#14202E] hover:text-[#E8A54B]"
      : tone === "amber"
        ? "text-[#E8A54B] hover:text-[#F3EDE2]"
        : "text-[#F3EDE2] hover:text-[#E8A54B]";

  const cls = `cable-link transition-colors duration-300 ${toneClass} ${className}`;

  if (href) {
    if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          onClick={onClick}
          aria-label={ariaLabel}
          className={cls}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        className={cls}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cls}
    >
      {children}
    </button>
  );
});

export default CableLink;
