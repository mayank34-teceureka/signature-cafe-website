<div align="center">

<!-- Animated Gradient Header Banner -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:050C16,50:CA793F,100:F2C98A&height=200&section=header&text=Signature%20Cafe%20Delhi&fontSize=48&fontColor=F5EDE0&animation=fadeIn&fontAlignY=38&desc=Rooftop%20Cafe%20%E2%80%A2%203D%20Scroll%20Experience%20%E2%80%A2%20Digital%20QR%20Menu&descAlignY=60&descSize=16" alt="Signature Cafe Delhi Banner" />

<!-- Animated Typing Tagline -->
<a href="https://github.com/rishvmiyani/signature-cafe-website">
  <img src="https://readme-typing-svg.demolab.com?font=DM+Sans&weight=500&size=20&duration=3000&pause=1000&color=F2C98A&center=true&vCenter=true&width=680&lines=Overlooking+the+Yamuna+%26+Signature+Bridge;Custom+Sunglasses+Lens+Zoom+Scroll+Portal;Built+with+Next.js+15+%E2%80%A2+GSAP+%E2%80%A2+Three.js+%E2%80%A2+Lenis;Fast+Mobile-First+QR+Digital+Menu" alt="Typing SVG" />
</a>

<br />

<!-- Tech Badges -->
<p>
  <img src="https://img.shields.io/badge/Next.js-15.5-050C16?style=for-the-badge&logo=nextdotjs&logoColor=F5EDE0" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-050C16?style=for-the-badge&logo=react&logoColor=F2C98A" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-050C16?style=for-the-badge&logo=typescript&logoColor=F2C98A" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-050C16?style=for-the-badge&logo=tailwindcss&logoColor=F2C98A" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/GSAP-ScrollTrigger-050C16?style=for-the-badge&logo=greensock&logoColor=CA793F" alt="GSAP" />
  <img src="https://img.shields.io/badge/Three.js-R3F-050C16?style=for-the-badge&logo=threedotjs&logoColor=F5EDE0" alt="Three.js" />
  <img src="https://img.shields.io/badge/Lenis-Smooth_Scroll-050C16?style=for-the-badge&logoColor=F2C98A" alt="Lenis" />
</p>

</div>

---

## ✨ Overview

**Signature Cafe Delhi** is an editorial, scroll-choreographed rooftop cafe website and fast QR digital menu located in **Majnu Ka Tilla**, overlooking the **Yamuna River** and the **Signature Bridge**.

It combines **smooth editorial storytelling**, a **custom SVG sunglasses-lens zoom portal**, **GSAP ScrollTrigger timelines**, **Three.js / React Three Fiber** 3D visuals, and a **zero-friction mobile QR menu**.

---

## 🎯 Key Features & Creative Motion

| Feature | Component / File | What It Does |
| --- | --- | --- |
| **Sunglasses Lens Zoom Portal** | `components/home/CafeLensPortal.tsx` | Pins the `charactor.svg` portrait, sweeps diagonal glare bands across both lenses, lights up a golden rim highlight, zooms smoothly through the left lens, and cross-fades into `/image.png` with a word-by-word headline reveal. |
| **Scroll Progress Rail** | `components/home/ScrollProgressRail.tsx` | Sleek fixed top gradient progress bar driven directly by GSAP `ScrollTrigger`. |
| **Real-Progress Bridge Preloader** | `components/motion/Preloader.tsx` | Minimalist SVG draws the Signature Bridge pylon & cables while preloading key assets (`0–100%`), with Skip & `prefers-reduced-motion` support. |
| **Scroll-Scrubbed Frame Sequence** | `components/home/FrameSequenceCanvas.tsx` | Reusable Apple-style HTML5 `<canvas>` sequence scrubber with a 60fps procedural dawn-to-night bridge fallback (ready for Blender/Cinema 4D WebP/AVIF frames). |
| **Chapter Storytelling** | `components/home/ChapterAlternating.tsx` | Alternating Rooftop, Kitchen, and Tonight sections with clip-path reveals, deep scroll parallax, and smooth hover zoom. |
| **Optional Spline 3D Slot** | `components/three/SplineSlot.tsx` | Clean drop-in placeholder component for embedding interactive Spline 3D scenes. |
| **Fast Digital QR Menu** | `app/menu/` & `public/qr/` | Category-filtered menu with generated table QR codes (`table-01` to `table-12`, `counter`, `instagram`). |

---

## 🎨 Art Direction — *Nocturnal Rooftop Atelier*

| Token | Hex | Usage |
| --- | --- | --- |
| **River Obsidian** | `#050C16` | Primary dark canvas & footer |
| **Espresso Bronze** | `#1A110C` | Secondary warm dark bands |
| **Sunlit Terracotta** | `#CA793F` | Lens portal background & warm accents |
| **Burnished Brass** | `#F2C98A` | Highlights, rim glows, progress rail |
| **Raw Oat Cream** | `#F5EDE0` | Editorial light sections & primary ink |

Typography pairs **Cormorant Garamond** (oversized display serif) with **DM Sans** (tracked micro-labels & crisp UI copy).

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, Turbopack-ready)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Motion & Scroll:** [GSAP 3 + ScrollTrigger](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/)
- **3D & Shaders:** [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), [Drei](https://drei.docs.pmnd.rs/)
- **Validation & Utilities:** [Zod](https://zod.dev/), [Lucide Icons](https://lucide.dev/), [QRCode](https://github.com/soldair/node-qrcode)

---

## 🚀 Run Locally in 3 Steps

### 1. Clone the repository
```bash
git clone https://github.com/rishvmiyani/signature-cafe-website.git
cd signature-cafe-website
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 📜 Available Scripts

```bash
npm run dev            # Start local Next.js dev server (http://localhost:3000)
npm run build          # Validate menu data & create production build
npm run start          # Run production server locally
npm run typecheck      # Run TypeScript compiler checks
npm run lint           # Run ESLint
npm run validate-menu  # Validate menu JSON schema with Zod
npm run generate-qr    # Regenerate table QR codes in public/qr/
npm test               # Run unit tests
```

---

## 📁 Project Structure

```text
signature-cafe-website/
├── app/                   # Next.js App Router pages (/, /menu, /the-rooftop, /the-kitchen, /tonight, /gallery, /visit, /qr)
├── components/
│   ├── home/              # CafeLensPortal, HeroSlideshow, EssenceScroll, DayToNightSection, ChapterAlternating, FrameSequenceCanvas, ScrollProgressRail
│   ├── layout/            # Header, Footer, ExploreOverlay, StickyMobileBar
│   ├── menu/              # Fast interactive MenuClient
│   ├── motion/            # MotionProvider, Preloader, AmbientLighting, CustomCursor
│   └── three/             # BridgeHeroScene, SignatureSculpture, GLSL shaders, SplineSlot
├── public/
│   ├── charactor.svg      # Custom illustrated character SVG for CafeLensPortal
│   ├── image.png          # Reveal photo inside the sunglasses lenses
│   ├── images/            # Hero, chapter, gallery, and dish photography
│   ├── models/            # signature-bridge.glb 3D model
│   └── qr/                # Generated SVG & PNG QR codes
└── scripts/               # Menu validation & QR generation scripts
```

---

<div align="center">

<!-- Animated Footer Wave -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:050C16,50:CA793F,100:F2C98A&height=120&section=footer" alt="Footer Wave" />

Built with care for **Signature Cafe Delhi** · Deployed on **Vercel**

</div>
