/**
 * Sanity v3 schema definition — Menu Item (Phase 2 CMS).
 * Mirrors Master Plan 5.3 & lib/menu/schema.ts for 1:1 migration from JSON seed data.
 */
export const menuItemSchema = {
  name: "menuItem",
  title: "Menu Item",
  type: "document",
  fields: [
    {
      name: "name",
      title: "Dish Name",
      type: "string",
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "menuCategory" }],
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "subcategory",
      title: "Subcategory (e.g. Breakfast, Hot Beverages, Sharing)",
      type: "string",
    },
    {
      name: "description",
      title: "One-line Description",
      type: "text",
      rows: 2,
    },
    {
      name: "priceInPaise",
      title: "Base Price (in Paise — e.g. 25000 for ₹250)",
      type: "number",
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "currency",
      title: "Currency",
      type: "string",
      initialValue: "INR",
      options: { list: ["INR"] },
    },
    {
      name: "variants",
      title: "Variants (Size / Protein Options)",
      type: "array",
      of: [
        {
          type: "object",
          name: "menuVariant",
          fields: [
            { name: "id", title: "Variant ID", type: "string" },
            { name: "label", title: "Label (e.g. Veg / Chicken / 12\")", type: "string" },
            { name: "priceInPaise", title: "Price in Paise", type: "number" },
            { name: "isAvailable", title: "Available", type: "boolean", initialValue: true },
          ],
        },
      ],
    },
    {
      name: "dietaryType",
      title: "Dietary Type",
      type: "string",
      initialValue: "unknown",
      options: {
        list: [
          { title: "Vegetarian", value: "vegetarian" },
          { title: "Vegan", value: "vegan" },
          { title: "Contains Egg", value: "egg" },
          { title: "Non-Vegetarian", value: "non-vegetarian" },
          { title: "Unknown / Confirm", value: "unknown" },
        ],
      },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "spiceLevel",
      title: "Spice Level (0–3)",
      type: "number",
      options: {
        list: [
          { title: "0 — None / Mild", value: 0 },
          { title: "1 — Gentle Warmth", value: 1 },
          { title: "2 — Medium", value: 2 },
          { title: "3 — Hot", value: 3 },
        ],
      },
    },
    {
      name: "allergens",
      title: "Allergens",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    },
    {
      name: "tags",
      title: "Highlights & Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Bestseller", value: "bestseller" },
          { title: "Chef Special", value: "chef-special" },
          { title: "Signature", value: "signature" },
          { title: "New", value: "new" },
          { title: "Must-Try", value: "must-try" },
          { title: "Kids Favourite", value: "kids-favourite" },
        ],
      },
    },
    {
      name: "image",
      title: "Dish Photograph",
      type: "image",
      options: { hotspot: true },
      fields: [
        {
          name: "alt",
          title: "Alt Text",
          type: "string",
          validation: (Rule: { required: () => unknown }) => Rule.required(),
        },
      ],
    },
    {
      name: "availability",
      title: "Availability",
      type: "string",
      initialValue: "available",
      options: {
        list: [
          { title: "Available", value: "available" },
          { title: "Sold Out", value: "sold-out" },
          { title: "Temporarily Unavailable", value: "temporarily-unavailable" },
          { title: "Seasonal", value: "seasonal" },
          { title: "Coming Soon", value: "coming-soon" },
        ],
      },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "isFeatured",
      title: "Featured Dish",
      type: "boolean",
      initialValue: false,
    },
    {
      name: "sortOrder",
      title: "Sort Order",
      type: "number",
      initialValue: 1,
    },
    {
      name: "verificationStatus",
      title: "Verification Status",
      type: "string",
      initialValue: "verify-before-launch",
      options: {
        list: [
          { title: "Verified by Cafe", value: "verified" },
          { title: "Verify Before Launch", value: "verify-before-launch" },
          { title: "Outdated", value: "outdated" },
        ],
      },
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "lastVerifiedAt",
      title: "Last Verified At",
      type: "datetime",
    },
    {
      name: "internalNotes",
      title: "Internal Notes (Staff Only)",
      type: "text",
      rows: 2,
    },
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "dietaryType",
      media: "image",
      status: "verificationStatus",
    },
  },
} as const;

export default menuItemSchema;
