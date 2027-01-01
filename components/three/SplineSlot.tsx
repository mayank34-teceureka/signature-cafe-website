"use client";

/**
 * Clearly marked optional slot for a future Spline 3D scene embed.
 * Pass your published Spline scene URL once designed at https://spline.design.
 */
export function SplineSlot({
  sceneUrl,
  label = "Interactive 3D Scene Slot",
}: {
  sceneUrl?: string;
  label?: string;
}) {
  if (!sceneUrl) {
    return (
      <div
        data-spline-slot="empty"
        aria-label={label}
        className="flex min-h-[320px] w-full items-center justify-center border border-[#F2C98A]/20 bg-[#1A110C]/40 px-6 text-center"
      >
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#F2C98A]/75">
          {label} — paste your Spline scene URL in props when ready
        </p>
      </div>
    );
  }

  return (
    <iframe
      src={sceneUrl}
      title={label}
      className="h-[520px] w-full border-0"
      loading="lazy"
      allow="fullscreen"
    />
  );
}
