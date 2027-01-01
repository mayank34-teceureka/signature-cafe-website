/**
 * Signature Cafe Delhi — Reels / Video Showcase Configuration.
 *
 * NOTE: We never scrape or download gated Instagram media directly.
 * Until the cafe supplies its own exported MP4 reels (placed in `public/videos/`),
 * each card runs an animated Ken Burns cinema preview using verified local photography
 * and links directly to `@signaturecafedelhi` on Instagram.
 *
 * To enable native looping video playback on any reel, simply:
 *  1. Drop the exported `.mp4` into `public/videos/reel-01.mp4` (etc.)
 *  2. Set `videoSrc: "/videos/reel-01.mp4"` on the matching entry below.
 *  3. Optionally update `instagramUrl` to the specific `/reel/...` permalink.
 */

export interface ReelItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  duration: string;
  tag: string;
  poster: string;
  posterAlt: string;
  /** Optional local cafe-owned MP4 file in `/public/videos/` */
  videoSrc?: string;
  /** Direct link to `@signaturecafedelhi` or specific Instagram Reel URL */
  instagramUrl: string;
}

export const CAFE_REELS: readonly ReelItem[] = [
  {
    id: "golden-hour-rooftop",
    index: "01",
    title: "Golden Hour Rail",
    subtitle: "Last sun off the Yamuna facing the Signature Bridge.",
    duration: "0:18",
    tag: "Rooftop",
    poster: "/images/chapter-rooftop.png",
    posterAlt: "Signature Cafe rooftop pergola glowing in golden hour facing the Yamuna and Signature Bridge",
    instagramUrl: "https://www.instagram.com/signaturecafedelhi/",
  },
  {
    id: "steam-off-the-momos",
    index: "02",
    title: "From the Steamer",
    subtitle: "Freshly pleated momos & fiery sesame chili chutney.",
    duration: "0:15",
    tag: "Kitchen",
    poster: "/images/kitchen-steam-momos.jpg",
    posterAlt: "Warm steam rising from bamboo steamer of Tibetan momos beside chili chutney",
    instagramUrl: "https://www.instagram.com/signaturecafedelhi/",
  },
  {
    id: "twilight-bridge-view",
    index: "03",
    title: "After Dusk",
    subtitle: "When the fairy lights switch on and the steel arch glows.",
    duration: "0:22",
    tag: "Tonight",
    poster: "/images/gallery-bridge-twilight.jpg",
    posterAlt: "Twilight panorama under rooftop pergola looking across the Yamuna to the lit Signature Bridge",
    instagramUrl: "https://www.instagram.com/signaturecafedelhi/",
  },
  {
    id: "morning-espresso-rail",
    index: "04",
    title: "8 AM Calm",
    subtitle: "Two espressos on cool marble before Majnu Ka Tilla wakes up.",
    duration: "0:14",
    tag: "Morning",
    poster: "/images/rooftop-morning-rail.jpg",
    posterAlt: "Two stoneware espresso cups beside the terrace rail overlooking the Yamuna in morning light",
    instagramUrl: "https://www.instagram.com/signaturecafedelhi/",
  },
  {
    id: "blue-booth-evening",
    index: "05",
    title: "Blue Booths & Glow",
    subtitle: "Velvet booths, dark wood slats, and warm amber pendants.",
    duration: "0:19",
    tag: "Lounge",
    poster: "/images/chapter-tonight.png",
    posterAlt: "Deep blue velvet booths under dark wood ceiling and warm glowing pendant lamps",
    instagramUrl: "https://www.instagram.com/signaturecafedelhi/",
  },
] as const;
