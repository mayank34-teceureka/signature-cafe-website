/**
 * Sanity v3 schema definition — Site Settings singleton (Phase 2 CMS).
 */
export const siteSettingsSchema = {
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fields: [
    { name: "name", title: "Cafe Name", type: "string", initialValue: "Signature Cafe Delhi" },
    { name: "tagline", title: "Tagline", type: "string" },
    { name: "phone", title: "Phone Number", type: "string" },
    { name: "whatsapp", title: "WhatsApp Number (E.164)", type: "string" },
    { name: "email", title: "Contact Email", type: "string" },
    { name: "address", title: "Full Address", type: "text", rows: 2 },
    { name: "hoursLabel", title: "Hours Label", type: "string", initialValue: "Open daily till 10:00 PM" },
    { name: "closingTime24h", title: "Closing Time (24h, e.g. 22:00)", type: "string", initialValue: "22:00" },
    { name: "instagramUrl", title: "Instagram URL", type: "url" },
    { name: "zomatoUrl", title: "Zomato Listing URL", type: "url" },
    { name: "googleMapsUrl", title: "Google Maps Directions URL", type: "url" },
    { name: "taxesNotice", title: "Taxes & Service Charge Notice", type: "string" },
    { name: "allergenNotice", title: "Allergen Disclaimer", type: "text", rows: 2 },
    { name: "tableCount", title: "Active Table QR Count", type: "number", initialValue: 12 },
  ],
} as const;

export default siteSettingsSchema;
