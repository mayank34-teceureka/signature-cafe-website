/**
 * Sanity v3 schema definition — Menu Category (Phase 2 CMS).
 * Plain typed schema object so it stays zero-dependency until Sanity Studio is installed.
 */
export const menuCategorySchema = {
  name: "menuCategory",
  title: "Menu Category",
  type: "document",
  fields: [
    {
      name: "name",
      title: "Category Name",
      type: "string",
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 64 },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "description",
      title: "Short Description",
      type: "text",
      rows: 2,
    },
    {
      name: "sortOrder",
      title: "Sort Order",
      type: "number",
      initialValue: 1,
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "isActive",
      title: "Active on Menu",
      type: "boolean",
      initialValue: true,
    },
  ],
  orderings: [
    {
      title: "Display Order",
      name: "sortOrderAsc",
      by: [{ field: "sortOrder", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "description",
      active: "isActive",
    },
  },
} as const;

export default menuCategorySchema;
