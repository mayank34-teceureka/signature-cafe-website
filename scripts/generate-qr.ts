import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";

interface QrManifestEntry {
  id: string;
  label: string;
  subtitle: string;
  kind: "table" | "counter" | "social";
  tableNumber: number | null;
  url: string;
  svgPath: string;
  pngPath: string;
}

interface QrManifest {
  baseUrl: string;
  siteUrlConfigured: boolean;
  errorCorrectionLevel: "H";
  generatedAt: string;
  entries: QrManifestEntry[];
}

const TABLE_COUNT = 12;
const DEFAULT_SITE_URL = "https://signaturecafedelhi.com";
const OUTPUT_DIR = path.join(process.cwd(), "public", "qr");

function resolveBaseUrl(): { baseUrl: string; configured: boolean } {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return {
      baseUrl: envUrl.replace(/\/+$/, ""),
      configured: true,
    };
  }
  return {
    baseUrl: DEFAULT_SITE_URL,
    configured: false,
  };
}

async function writeQrAssets(
  id: string,
  url: string
): Promise<{ svgPath: string; pngPath: string }> {
  const svgFile = path.join(OUTPUT_DIR, `${id}.svg`);
  const pngFile = path.join(OUTPUT_DIR, `${id}.png`);

  // High-contrast deep navy on pure white for reliable camera scanning in low rooftop light
  const commonOptions = {
    errorCorrectionLevel: "H" as const,
    margin: 3,
    color: {
      dark: "#061222",
      light: "#FFFFFF",
    },
  };

  const svgString = await QRCode.toString(url, {
    ...commonOptions,
    type: "svg",
  });
  fs.writeFileSync(svgFile, svgString, "utf-8");

  await QRCode.toFile(pngFile, url, {
    ...commonOptions,
    width: 1024,
  });

  return {
    svgPath: `/qr/${id}.svg`,
    pngPath: `/qr/${id}.png`,
  };
}

async function main(): Promise<void> {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const { baseUrl, configured } = resolveBaseUrl();

  if (!configured) {
    console.warn(
      `[generate-qr] NEXT_PUBLIC_SITE_URL not set; using placeholder "${DEFAULT_SITE_URL}". Re-run after setting production URL.`
    );
  }

  const entries: QrManifestEntry[] = [];

  // Counter / generic menu QR
  const counterUrl = `${baseUrl}/menu?src=counter`;
  const counterAssets = await writeQrAssets("counter", counterUrl);
  entries.push({
    id: "counter",
    label: "Counter & Standee",
    subtitle: "Generic Digital Menu",
    kind: "counter",
    tableNumber: null,
    url: counterUrl,
    ...counterAssets,
  });

  // Instagram bio / social card QR
  const igUrl = `${baseUrl}/menu?src=ig`;
  const igAssets = await writeQrAssets("instagram", igUrl);
  entries.push({
    id: "instagram",
    label: "Instagram Bio / Story",
    subtitle: "Social Entry Menu",
    kind: "social",
    tableNumber: null,
    url: igUrl,
    ...igAssets,
  });

  // Table QRs 1–12
  for (let table = 1; table <= TABLE_COUNT; table += 1) {
    const padded = String(table).padStart(2, "0");
    const id = `table-${padded}`;
    const url = `${baseUrl}/menu?table=${table}&src=qr`;
    const assets = await writeQrAssets(id, url);

    entries.push({
      id,
      label: `Table ${table}`,
      subtitle: "Scan to view menu",
      kind: "table",
      tableNumber: table,
      url,
      ...assets,
    });
  }

  const manifest: QrManifest = {
    baseUrl,
    siteUrlConfigured: configured,
    errorCorrectionLevel: "H",
    generatedAt: new Date().toISOString(),
    entries,
  };

  fs.writeFileSync(
    path.join(OUTPUT_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf-8"
  );

  console.log(
    `[generate-qr] Generated ${entries.length} QR sets (SVG + 1024px PNG, EC level H) -> public/qr/ for ${baseUrl}`
  );
}

main().catch((err) => {
  console.error("[generate-qr] Failed:", err);
  process.exit(1);
});
