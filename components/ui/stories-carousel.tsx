"use client";

import type {
  ComponentProps,
  HTMLAttributes,
  VideoHTMLAttributes,
} from "react";
import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export { cn };

export type StoriesProps = ComponentProps<typeof Carousel>;

export const Stories = ({ className, opts, ...props }: StoriesProps) => (
  <Carousel
    className={cn("w-full", className)}
    opts={{
      align: "start",
      loop: false,
      dragFree: true,
      ...opts,
    }}
    {...props}
  />
);

export type StoriesContentProps = ComponentProps<typeof CarouselContent>;

export const StoriesContent = ({
  className,
  ...props
}: StoriesContentProps) => (
  <CarouselContent className={cn("gap-3 md:gap-4", className)} {...props} />
);

export type StoryProps = HTMLAttributes<HTMLDivElement>;

export const Story = ({ className, ...props }: StoryProps) => (
  <CarouselItem className="basis-auto">
    <div
      className={cn(
        "group relative overflow-hidden border border-[#F3EDE2]/14 bg-[#081629]",
        "cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        "hover:-translate-y-1 hover:border-[#E8A54B]/60",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8A54B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061222]",
        className,
      )}
      role="button"
      tabIndex={0}
      {...props}
    />
  </CarouselItem>
);

export type StoryVideoProps = VideoHTMLAttributes<HTMLVideoElement>;

const tRegex = /t=(\d+(?:\.\d+)?)/;

export const StoryVideo = ({ className, ...props }: StoryVideoProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const initialTimeRef = useRef<number>(0);

  useEffect(() => {
    const src = (props.src ?? "") as string;
    let initialTime = 0;
    if (typeof src === "string") {
      const hashIndex = src.indexOf("#");
      if (hashIndex !== -1) {
        const hash = src.slice(hashIndex + 1);
        const tMatch = hash.match(tRegex);
        if (tMatch) {
          initialTime = Number.parseFloat(tMatch[1]);
        }
      }
    }
    initialTimeRef.current = initialTime;
  }, [props.src]);

  const safePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        // Silently ignore autoplay/gesture rejections on restricted browsers
      });
    }
  };

  const resetVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    try {
      v.currentTime = initialTimeRef.current;
    } catch {
      // Ignore seek errors before metadata loads
    }
  };

  return (
    <video
      className={cn(
        "absolute inset-0 h-full w-full object-cover",
        "transition-opacity duration-300",
        "group-hover:opacity-95",
        className,
      )}
      loop
      muted
      playsInline
      onBlur={resetVideo}
      onFocus={safePlay}
      onMouseOut={resetVideo}
      onMouseOver={safePlay}
      onTouchStart={safePlay}
      preload="metadata"
      ref={videoRef}
      {...props}
    />
  );
};

export type StoryImageProps = ComponentProps<"img"> & {
  alt: string;
};

export const StoryImage = ({ className, alt, ...props }: StoryImageProps) => (
  <img
    alt={alt}
    className={cn(
      "absolute inset-0 h-full w-full object-cover",
      "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
      "group-hover:scale-[1.04]",
      className,
    )}
    {...props}
  />
);

export type StoryAuthorProps = HTMLAttributes<HTMLDivElement>;

export const StoryAuthor = ({
  className,
  children,
  ...props
}: StoryAuthorProps) => (
  <div
    className={cn(
      "absolute right-0 bottom-0 left-0 z-10",
      "p-3.5 text-[#F3EDE2]",
      className,
    )}
    {...props}
  >
    <div className="flex items-center gap-2.5">{children}</div>
  </div>
);

export type StoryAuthorImageProps = ComponentProps<typeof Avatar> & {
  src?: string;
  name?: string;
  fallback?: string;
};

export const StoryAuthorImage = ({
  src,
  fallback,
  name,
  className,
  ...props
}: StoryAuthorImageProps) => (
  <Avatar
    className={cn("h-7 w-7 border border-[#E8A54B]/45 bg-[#061222]", className)}
    {...props}
  >
    {src && <AvatarImage alt={name ?? ""} src={src} className="object-contain p-0.5" />}
    <AvatarFallback className="bg-[#061222] text-[10px] text-[#E8A54B]">
      {fallback || name?.charAt(0)?.toUpperCase()}
    </AvatarFallback>
  </Avatar>
);

export type StoryAuthorNameProps = HTMLAttributes<HTMLSpanElement>;

export const StoryAuthorName = ({
  className,
  ...props
}: StoryAuthorNameProps) => (
  <span className={cn("truncate text-[13px] font-medium tracking-[0.02em]", className)} {...props} />
);

export type StoryTitleProps = HTMLAttributes<HTMLDivElement>;

export const StoryTitle = ({ className, ...props }: StoryTitleProps) => (
  <div
    className={cn(
      "absolute top-0 right-0 left-0 z-10",
      "p-3.5 text-[#F3EDE2]",
      className,
    )}
    {...props}
  />
);

export type StoryOverlayProps = HTMLAttributes<HTMLDivElement> & {
  side?: "top" | "bottom";
};

export const StoryOverlay = ({
  className,
  side = "bottom",
  ...props
}: StoryOverlayProps) => {
  const positionClasses =
    side === "top" ? "top-0 bg-gradient-to-b" : "bottom-0 bg-gradient-to-t";

  return (
    <div
      className={cn(
        "pointer-events-none absolute right-0 left-0 h-28 from-[#061222]/90 via-[#061222]/35 to-transparent",
        positionClasses,
        className,
      )}
      {...props}
    />
  );
};
