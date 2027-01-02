"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CarouselOptions {
  align?: "start" | "center" | "end";
  loop?: boolean;
  dragFree?: boolean;
}

export interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  opts?: CarouselOptions;
}

const CarouselContext = React.createContext<{ opts?: CarouselOptions }>({});

export const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  ({ className, opts, children, ...props }, ref) => (
    <CarouselContext.Provider value={{ opts }}>
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        className={cn("relative w-full", className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  ),
);
Carousel.displayName = "Carousel";

export const CarouselContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { opts } = React.useContext(CarouselContext);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const dragState = React.useRef({ active: false, startX: 0, scrollLeft: 0 });

  const setRef = (node: HTMLDivElement | null) => {
    trackRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !trackRef.current) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const stopDrag = () => {
    dragState.current.active = false;
  };

  return (
    <div
      ref={setRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerLeave={stopDrag}
      className={cn(
        "no-scrollbar flex w-full overflow-x-auto pb-2",
        opts?.dragFree ? "snap-none" : "snap-x snap-mandatory",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
CarouselContent.displayName = "CarouselContent";

export const CarouselItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    role="group"
    aria-roledescription="slide"
    className={cn("min-w-0 shrink-0 grow-0 snap-start", className)}
    {...props}
  />
));
CarouselItem.displayName = "CarouselItem";
