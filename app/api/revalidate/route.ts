import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

interface RevalidatePayload {
  _type?: string;
  slug?: { current?: string } | string;
  paths?: string[];
  tags?: string[];
}

function constantTimeMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf-8");
  const b = Buffer.from(expected, "utf-8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function extractSecret(req: NextRequest): string | null {
  const headerSecret = req.headers.get("x-revalidate-secret");
  if (headerSecret) return headerSecret;

  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  const querySecret = req.nextUrl.searchParams.get("secret");
  if (querySecret) return querySecret;

  return null;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      {
        revalidated: false,
        error: "REVALIDATE_SECRET is not configured on this environment.",
      },
      { status: 503 }
    );
  }

  const providedSecret = extractSecret(req);
  if (!providedSecret || !constantTimeMatch(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { revalidated: false, error: "Invalid or missing revalidation secret." },
      { status: 401 }
    );
  }

  let body: RevalidatePayload = {};
  try {
    const text = await req.text();
    if (text.trim().length > 0) {
      body = JSON.parse(text) as RevalidatePayload;
    }
  } catch {
    return NextResponse.json(
      { revalidated: false, error: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  const pathsToRevalidate = new Set<string>(["/menu"]);
  const tagsToRevalidate = new Set<string>();

  if (Array.isArray(body.paths)) {
    for (const p of body.paths) {
      if (typeof p === "string" && p.startsWith("/") && !p.includes("..")) {
        pathsToRevalidate.add(p);
      }
    }
  }

  if (Array.isArray(body.tags)) {
    for (const t of body.tags) {
      if (typeof t === "string" && t.trim().length > 0) {
        tagsToRevalidate.add(t.trim());
      }
    }
  }

  // Sanity Phase 2 document-type aware defaults
  switch (body._type) {
    case "menuCategory": {
      const slug =
        typeof body.slug === "string" ? body.slug : body.slug?.current;
      pathsToRevalidate.add("/menu");
      if (slug && /^[a-z0-9-]+$/.test(slug)) {
        pathsToRevalidate.add(`/menu/${slug}`);
      }
      tagsToRevalidate.add("menu");
      break;
    }
    case "menuItem":
      pathsToRevalidate.add("/menu");
      pathsToRevalidate.add("/");
      tagsToRevalidate.add("menu");
      break;
    case "siteSettings":
    case "announcement":
      pathsToRevalidate.add("/");
      pathsToRevalidate.add("/menu");
      pathsToRevalidate.add("/visit");
      tagsToRevalidate.add("site-settings");
      break;
    default:
      break;
  }

  const revalidatedPaths = Array.from(pathsToRevalidate);
  const revalidatedTags = Array.from(tagsToRevalidate);

  for (const p of revalidatedPaths) {
    revalidatePath(p);
  }
  for (const t of revalidatedTags) {
    revalidateTag(t);
  }

  return NextResponse.json({
    revalidated: true,
    paths: revalidatedPaths,
    tags: revalidatedTags,
    timestamp: new Date().toISOString(),
  });
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    { error: "Method not allowed. Use POST with revalidation secret." },
    { status: 405 }
  );
}
