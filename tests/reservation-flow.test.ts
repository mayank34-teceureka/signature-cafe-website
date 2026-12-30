import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { SITE } from "../content/site";
import { VERIFIED_BUSINESS_INFO } from "../content/verified-business-info";
import { getMenuJsonLd, getRestaurantJsonLd } from "../lib/seo/structured-data";

describe("reservation flow & verified business info guardrails", () => {
  it("keeps conflicting phone number unconfirmed with CONFIRM_ME placeholder", () => {
    assert.equal(
      SITE.isPhoneConfirmed,
      false,
      "SITE.isPhoneConfirmed must remain false until owner resolves the phone conflict",
    );
    assert.equal(
      SITE.phoneDisplay,
      "CONFIRM_ME",
      "SITE.phoneDisplay must hold CONFIRM_ME placeholder while phone conflict is open",
    );
    assert.equal(
      SITE.phoneHref,
      null,
      "SITE.phoneHref must remain null until phone number is confirmed",
    );
    assert.equal(
      VERIFIED_BUSINESS_INFO.contactAudit.publicPhoneAllowed,
      false,
      "VERIFIED_BUSINESS_INFO.contactAudit.publicPhoneAllowed must remain false",
    );
    assert.equal(
      VERIFIED_BUSINESS_INFO.contactAudit.status,
      "conflict",
      "Phone conflict status must be recorded explicitly",
    );
  });

  it("includes rooftop seating preference in the WhatsApp reservation message template", async () => {
    const whatsappPath = path.resolve(process.cwd(), "lib/integrations/whatsapp.ts");
    assert.equal(
      fs.existsSync(whatsappPath),
      true,
      "Expected lib/integrations/whatsapp.ts to exist for reservation message formatting",
    );

    const whatsappModulePath = "../lib/integrations/whatsapp";
    const whatsappModule = (await import(whatsappModulePath)) as Record<string, unknown>;
    const builderCandidate =
      whatsappModule.buildReservationWhatsAppMessage ??
      whatsappModule.buildWhatsAppReservationMessage ??
      whatsappModule.formatReservationMessage ??
      whatsappModule.buildReservationMessage;

    if (typeof builderCandidate === "function") {
      const message = String(
        builderCandidate({
          name: "Aarav",
          guests: 4,
          partySize: 4,
          date: "2026-12-30",
          time: "18:30",
          seatingPreference: "rooftop",
          seating: "rooftop",
          notes: "Near bridge view if available",
        }),
      );
      assert.match(
        message,
        /rooftop/i,
        "WhatsApp reservation message must explicitly state rooftop seating preference",
      );
    } else {
      const source = fs.readFileSync(whatsappPath, "utf8");
      assert.match(
        source,
        /rooftop/i,
        "WhatsApp integration template must reference rooftop seating preference",
      );
    }
  });

  it("omits unconfirmed telephone and fake aggregateRating from Restaurant JSON-LD", () => {
    const jsonLd = getRestaurantJsonLd();

    assert.equal(jsonLd["@context"], "https://schema.org");
    assert.equal(jsonLd.name, SITE.name);
    assert.equal(
      "telephone" in jsonLd,
      false,
      "Restaurant JSON-LD must omit telephone while isPhoneConfirmed === false",
    );
    assert.equal(
      "aggregateRating" in jsonLd,
      false,
      "Restaurant JSON-LD must never emit unverified aggregateRating",
    );
    assert.equal(
      "review" in jsonLd,
      false,
      "Restaurant JSON-LD must never emit fake reviews",
    );
    assert.equal(
      JSON.stringify(jsonLd).includes("CONFIRM_ME"),
      false,
      "Restaurant JSON-LD must never leak CONFIRM_ME placeholders",
    );
  });

  it("strips alcohol categories/drinks defensively from Menu JSON-LD while keeping cooked sauce dish names", () => {
    const menuJsonLd = getMenuJsonLd(
      [
        { id: "cat-coffee", slug: "coffee", name: "Coffee", isActive: true },
        { id: "cat-pasta", slug: "pizza-pasta", name: "Pizza & Pasta", isActive: true },
        { id: "cat-beer", slug: "craft-beer", name: "Craft Beer", isActive: true },
      ],
      [
        {
          slug: "latte",
          name: "Caffe Latte",
          categoryId: "cat-coffee",
          priceInPaise: 22000,
          dietaryType: "vegetarian",
          availability: "available",
        },
        {
          slug: "vodka-stracciatella-pasta",
          name: "Vodka Stracciatella Pasta",
          categoryId: "cat-pasta",
          priceInPaise: 48000,
          dietaryType: "vegetarian",
          availability: "available",
        },
        {
          slug: "ipa-pint",
          name: "IPA Pint",
          categoryId: "cat-beer",
          priceInPaise: 45000,
          dietaryType: "vegetarian",
          availability: "available",
        },
        {
          slug: "mojito-vodka",
          name: "Vodka Mojito",
          categoryId: "cat-coffee",
          priceInPaise: 49000,
          dietaryType: "vegetarian",
          availability: "available",
        },
      ],
    );

    const serialized = JSON.stringify(menuJsonLd);
    assert.match(serialized, /Caffe Latte/);
    assert.match(serialized, /Vodka Stracciatella Pasta/);
    assert.doesNotMatch(serialized, /Craft Beer/i);
    assert.doesNotMatch(serialized, /IPA Pint/i);
    assert.doesNotMatch(serialized, /Vodka Mojito/i);
  });
});
