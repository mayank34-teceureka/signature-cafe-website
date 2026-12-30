/**
 * Sanity v3 schema definition — Announcement / Rooftop Notice Banner (Phase 2 CMS).
 */
export const announcementSchema = {
  name: "announcement",
  title: "Announcement Banner",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Short Label",
      type: "string",
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "message",
      title: "Banner Message",
      type: "text",
      rows: 2,
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "severity",
      title: "Tone",
      type: "string",
      initialValue: "info",
      options: {
        list: [
          { title: "Info (Brass)", value: "info" },
          { title: "Event / Live Music", value: "event" },
          { title: "Hours Update / Weather Closure", value: "notice" },
        ],
      },
    },
    { name: "ctaLabel", title: "Optional CTA Label", type: "string" },
    { name: "ctaHref", title: "Optional CTA Link", type: "string" },
    { name: "activeFrom", title: "Active From", type: "datetime" },
    { name: "activeUntil", title: "Active Until", type: "datetime" },
    { name: "isActive", title: "Published", type: "boolean", initialValue: false },
  ],
} as const;

export default announcementSchema;
