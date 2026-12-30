import { z } from "zod";

export const DietaryTypeSchema = z.enum([
  "vegetarian",
  "vegan",
  "egg",
  "non-vegetarian",
  "unknown",
]);

export const MenuTagSchema = z.enum([
  "bestseller",
  "chef-special",
  "signature",
  "new",
  "must-try",
  "kids-favourite",
]);

export const AvailabilitySchema = z.enum([
  "available",
  "sold-out",
  "temporarily-unavailable",
  "seasonal",
  "coming-soon",
]);

export const VerificationStatusSchema = z.enum([
  "verified",
  "verify-before-launch",
  "outdated",
]);

export const SpiceLevelSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

export const MenuVariantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  priceInPaise: z.number().int().positive(),
  isAvailable: z.boolean(),
});

export const MenuImageSchema = z.object({
  src: z.string().min(1).startsWith("/"),
  alt: z.string().trim().min(1, "Image alt text is required"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const MenuItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  slug: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
  categoryId: z.string().min(1),
  subcategory: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  priceInPaise: z.number().int().positive(),
  currency: z.literal("INR"),
  variants: z.array(MenuVariantSchema).optional(),
  dietaryType: DietaryTypeSchema,
  spiceLevel: SpiceLevelSchema.optional(),
  allergens: z.array(z.string().trim().min(1)).optional(),
  tags: z.array(MenuTagSchema).optional(),
  image: MenuImageSchema.optional(),
  availability: AvailabilitySchema,
  isFeatured: z.boolean(),
  sortOrder: z.number().int().nonnegative(),
  verificationStatus: VerificationStatusSchema,
  lastVerifiedAt: z.string().optional(),
  internalNotes: z.string().optional(),
});

export const MenuCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  slug: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
  description: z.string().trim().min(1).optional(),
  sortOrder: z.number().int().nonnegative(),
  isActive: z.boolean(),
});

export const MenuDatasetSchema = z.object({
  schemaVersion: z.string().min(1),
  currency: z.literal("INR"),
  updatedAt: z.string().min(1),
  notice: z.string().optional(),
  categories: z.array(MenuCategorySchema).min(1),
  items: z.array(MenuItemSchema).min(1),
});

export type DietaryType = z.infer<typeof DietaryTypeSchema>;
export type MenuTag = z.infer<typeof MenuTagSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;
export type SpiceLevel = z.infer<typeof SpiceLevelSchema>;
export type MenuVariant = z.infer<typeof MenuVariantSchema>;
export type MenuImage = z.infer<typeof MenuImageSchema>;
export type MenuItem = z.infer<typeof MenuItemSchema>;
export type MenuCategory = z.infer<typeof MenuCategorySchema>;
export type MenuDataset = z.infer<typeof MenuDatasetSchema>;
