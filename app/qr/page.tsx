import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Download, ExternalLink, Printer } from "lucide-react";

export const metadata: Metadata = {
  title: "Table QR Codes & Print Sheet | Signature Cafe Delhi",
  description:
    "High-error-correction printable QR codes for Tables 1–12, counter standees, and Instagram bio links at Signature Cafe Delhi.",
  robots: { index: false, follow: false },
};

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
  errorCorrectionLevel: string;
  generatedAt: string;
  entries: QrManifestEntry[];
}

function loadQrManifest(): QrManifest | null {
  const manifestPath = path.join(process.cwd(), "public", "qr", "manifest.json");
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as QrManifest;
  } catch {
    return null;
  }
}

export default function QrManagementPage() {
  const manifest = loadQrManifest();
  const generalEntries =
    manifest?.entries.filter((e) => e.kind !== "table") ?? [];
  const tableEntries =
    manifest?.entries.filter((e) => e.kind === "table") ?? [];

  return (
    <div className="min-h-screen bg-[#061222] text-[#F4EBD9]">
      {/* Print stylesheet for clean A4 3-column table tent cutouts */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            background: #ffffff !important;
            color: #061222 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .qr-no-print {
            display: none !important;
          }
          .qr-print-sheet {
            padding: 0 !important;
            max-width: 100% !important;
          }
          .qr-print-grid {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 8mm !important;
          }
          .qr-print-card {
            break-inside: avoid;
            page-break-inside: avoid;
            border: 1.5pt solid #0B1D33 !important;
            background: #ffffff !important;
            color: #061222 !important;
            padding: 5mm !important;
          }
          .qr-print-card * {
            color: #061222 !important;
          }
          .qr-print-meta {
            color: #334155 !important;
          }
          .qr-page-break {
            break-before: page;
            page-break-before: always;
          }
        }
      `}</style>

      {/* Screen-only Header */}
      <header className="qr-no-print border-b border-[#F4EBD9]/15 bg-[#0B1D33]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#F4EBD9]/20 px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4EBD9]/85 hover:border-[#C9A24B] hover:text-[#C9A24B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Menu</span>
            </Link>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A24B]">
                Staff Print Tool · Error Correction H
              </p>
              <h1 className="font-serif text-2xl font-normal text-[#F4EBD9] sm:text-3xl">
                QR Code Sheet — Tables 1–12 &amp; Counter
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 border border-[#C9A24B]/40 bg-[#14202E] px-3.5 py-2.5 font-mono text-[11px] text-[#F4EBD9]/85">
            <Printer className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
            <span>Press ⌘P / Ctrl+P to print A4 sheet</span>
          </div>
        </div>
      </header>

      <main className="qr-print-sheet mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!manifest ? (
          <div className="border border-[#C9A24B]/40 bg-[#0B1D33] p-8 text-center">
            <AlertTriangle
              className="mx-auto h-8 w-8 text-[#C9A24B]"
              aria-hidden="true"
            />
            <h2 className="mt-3 font-serif text-2xl text-[#F4EBD9]">
              QR assets not generated yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#F4EBD9]/75">
              Run{" "}
              <code className="bg-[#14202E] px-2 py-0.5 font-mono text-xs text-[#C9A24B]">
                npm run generate-qr
              </code>{" "}
              to generate Table 1–12, counter, and Instagram bio QR codes in{" "}
              <code className="font-mono text-xs">public/qr/</code>.
            </p>
          </div>
        ) : (
          <>
            {/* Status / Base URL Banner (screen-only) */}
            <div className="qr-no-print mb-8 border border-[#F4EBD9]/15 bg-[#0B1D33] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A24B]">
                    Encoded Base URL
                  </p>
                  <p className="font-mono text-sm text-[#F4EBD9]">
                    {manifest.baseUrl}
                  </p>
                  <p className="font-mono text-[10px] text-[#F4EBD9]/55">
                    EC Level: {manifest.errorCorrectionLevel} (30% damage
                    tolerance) · Generated{" "}
                    {new Date(manifest.generatedAt).toLocaleString("en-IN")}
                  </p>
                </div>

                {!manifest.siteUrlConfigured && (
                  <div className="flex max-w-md items-start gap-2 border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      <code>NEXT_PUBLIC_SITE_URL</code> is not set — QR codes
                      currently point to the placeholder domain. Set it and
                      re-run <code>npm run generate-qr</code> before printing
                      final tent cards.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Counter & Instagram QRs */}
            <section className="mb-10">
              <h2 className="qr-no-print mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[#C9A24B]">
                Counter &amp; Social Entry QR Codes
              </h2>
              <div className="qr-print-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {generalEntries.map((entry) => (
                  <article
                    key={entry.id}
                    className="qr-print-card flex flex-col border border-[#C9A24B]/35 bg-[#0B1D33] p-5"
                  >
                    <div className="text-center">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
                        Signature Cafe Delhi
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-normal text-[#F4EBD9]">
                        {entry.label}
                      </h3>
                      <p className="qr-print-meta text-xs text-[#F4EBD9]/65">
                        {entry.subtitle}
                      </p>
                    </div>

                    <div className="mx-auto my-4 w-full max-w-[220px] border border-[#0B1D33] bg-white p-2.5">
                      {/* Using img tag for crisp SVG rendering on both screen and print */}
                      <img
                        src={entry.svgPath}
                        alt={`QR code for ${entry.label} (${entry.url})`}
                        width={220}
                        height={220}
                        className="h-auto w-full"
                      />
                    </div>

                    <p className="qr-print-meta break-all text-center font-mono text-[10px] text-[#F4EBD9]/60">
                      {entry.url}
                    </p>

                    <div className="qr-no-print mt-4 grid grid-cols-3 gap-2 border-t border-[#F4EBD9]/12 pt-3">
                      <a
                        href={entry.svgPath}
                        download={`${entry.id}.svg`}
                        className="flex min-h-[40px] items-center justify-center gap-1 border border-[#F4EBD9]/20 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4EBD9]/85 hover:border-[#C9A24B] hover:text-[#C9A24B]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>SVG</span>
                      </a>
                      <a
                        href={entry.pngPath}
                        download={`${entry.id}.png`}
                        className="flex min-h-[40px] items-center justify-center gap-1 border border-[#F4EBD9]/20 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4EBD9]/85 hover:border-[#C9A24B] hover:text-[#C9A24B]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>PNG</span>
                      </a>
                      <Link
                        href={
                          entry.kind === "social"
                            ? "/menu?src=ig"
                            : "/menu?src=counter"
                        }
                        className="flex min-h-[40px] items-center justify-center gap-1 border border-[#C9A24B]/45 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C9A24B] hover:bg-[#C9A24B] hover:text-[#061222]"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>Test</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Tables 1–12 Printable Grid */}
            <section className="qr-page-break">
              <h2 className="qr-no-print mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[#C9A24B]">
                Table Tent QR Codes (Tables 1–12)
              </h2>
              <div className="qr-print-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {tableEntries.map((entry) => (
                  <article
                    key={entry.id}
                    className="qr-print-card flex flex-col border border-[#F4EBD9]/20 bg-[#0B1D33] p-5"
                  >
                    <div className="text-center">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
                        Signature Cafe Delhi
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-normal text-[#F4EBD9]">
                        {entry.label}
                      </h3>
                      <p className="qr-print-meta text-xs text-[#F4EBD9]/65">
                        {entry.subtitle} · Open till 10 PM
                      </p>
                    </div>

                    <div className="mx-auto my-4 w-full max-w-[200px] border border-[#0B1D33] bg-white p-2">
                      <img
                        src={entry.svgPath}
                        alt={`QR code for ${entry.label} (${entry.url})`}
                        width={200}
                        height={200}
                        className="h-auto w-full"
                      />
                    </div>

                    <p className="qr-print-meta break-all text-center font-mono text-[9px] text-[#F4EBD9]/55">
                      {entry.url}
                    </p>

                    <div className="qr-no-print mt-4 grid grid-cols-3 gap-2 border-t border-[#F4EBD9]/12 pt-3">
                      <a
                        href={entry.svgPath}
                        download={`${entry.id}.svg`}
                        className="flex min-h-[40px] items-center justify-center gap-1 border border-[#F4EBD9]/20 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4EBD9]/85 hover:border-[#C9A24B] hover:text-[#C9A24B]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>SVG</span>
                      </a>
                      <a
                        href={entry.pngPath}
                        download={`${entry.id}.png`}
                        className="flex min-h-[40px] items-center justify-center gap-1 border border-[#F4EBD9]/20 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4EBD9]/85 hover:border-[#C9A24B] hover:text-[#C9A24B]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>PNG</span>
                      </a>
                      <Link
                        href={`/menu?table=${entry.tableNumber}&src=qr`}
                        className="flex min-h-[40px] items-center justify-center gap-1 border border-[#C9A24B]/45 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C9A24B] hover:bg-[#C9A24B] hover:text-[#061222]"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>Test</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
