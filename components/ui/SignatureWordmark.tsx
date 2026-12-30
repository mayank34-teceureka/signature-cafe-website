"use client";

import React from "react";
import Image from "next/image";

export interface SignatureWordmarkProps {
  variant?: "hero" | "footer" | "compact";
  tone?: "light" | "dark" | "gold";
  showCursive?: boolean;
  drawProgress?: number;
  className?: string;
}

/**
 * Official Signature Cafe Delhi handwritten script logo
 * (extracted cleanly from the client-provided logo PNGs on exact brand blue #013668).
 */
export function SignatureWordmark({
  variant = "hero",
  tone = "light",
  className = "",
}: SignatureWordmarkProps) {
  const src =
    tone === "dark"
      ? "/images/signature-cafe-logo-dark.png"
      : tone === "gold"
        ? "/images/signature-cafe-logo-gold.png"
        : "/images/signature-cafe-logo-white.png";

  if (variant === "compact") {
    return (
      <span className={`inline-flex items-center select-none ${className}`}>
        <Image
          src={src}
          alt="Signature Cafe"
          width={652}
          height={389}
          priority
          className="h-[34px] w-auto md:h-[38px]"
        />
      </span>
    );
  }

  if (variant === "footer") {
    return (
      <div className={`relative inline-flex flex-col items-start select-none ${className}`}>
        <Image
          src={src}
          alt="Signature Cafe"
          width={652}
          height={389}
          className="h-auto w-[clamp(14rem,34vw,26rem)]"
        />
      </div>
    );
  }

  return (
    <div className={`relative inline-flex flex-col items-start select-none ${className}`}>
      <Image
        src={src}
        alt="Signature Cafe Delhi"
        width={652}
        height={389}
        priority
        className="h-auto w-[clamp(16rem,36vw,34rem)]"
      />
    </div>
  );
}

export default SignatureWordmark;
