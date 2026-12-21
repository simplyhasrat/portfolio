# Hasrat Marwaha — Premium 3D Interactive Developer Portfolio

A bespoke, editorial-inspired developer portfolio crafted with **React**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Framer Motion**, and **Lenis**.

Designed with a botanical aesthetic using a sophisticated palette of **Warm Cream**, **Light Sage**, **Dusty Pink**, and **Deep Sage**.

---

## 🌿 Visual Identity & Color Palette

- **Warm Cream (`#F7F1E5`)**: Primary editorial background & canvas
- **Light Sage (`#DCE6D5`)**: Secondary card backgrounds & glass highlights
- **Dusty Pink (`#E9BFC8`)**: Primary action buttons & glowing accents
- **Deep Sage (`#82977E`)**: Button hover states, icon fills, and subtle focus lines
- **Muted Rose (`#B98791`)**: Editorial italic typography accents & decorative elements
- **Soft Charcoal (`#353B35`)**: High-contrast, legible headings and typography

---

## ✨ Key Features & Sections

1. **Sticky Glass Navigation Bar**
   - Translucent cream blur (`backdrop-blur-md`)
   - Animated active section indicator
   - Live availability badge: `● Available for opportunities`
   - Responsive mobile navigation drawer

2. **Editorial Hero Section with Interactive 3D Canvas**
   - Split layout with editorial typography and text reveals
   - Interactive 3D composition with floating translucent sage spheres, soft pink glass objects, cream geometric forms, and ambient particles
   - Mouse-responsive parallax and continuous organic oscillation
   - Graceful CSS fallback for non-WebGL devices

3. **About Me**
   - Personal narrative and design philosophy
   - Profile illustration frame with customizable photo placeholder
   - 3 highlight cards: `01 Creativity`, `02 Development`, `03 Learning`

4. **Interactive Skills Showcase**
   - 3D hover-tilt cards for **Python**, **HTML5**, **CSS3**, and **Web Development**
   - Subtle botanical gradients, animated technology icons, and structured topic tags
   - Free of fake proficiency bars

5. **Featured Projects**
   - **The Product Guys**: macOS-style browser window showcase featuring the actual project screenshot (`/projects/the-product-guys.jpg`)
   - Interactive full-resolution preview modal
   - Reusable template card for effortlessly adding future projects

6. **Animated Journey Timeline**
   - Vertical timeline with a thin sage spine and pink glowing milestone nodes
   - Authentic milestones: Exploring programming, Learning Python, Learning HTML & CSS, Working on The Product Guys, and Exploring interactive web development

7. **Contact & Connect**
   - Direct contact card with Hasrat Marwaha & `marwahahasrat4279@gmail.com`
   - One-click copy email button with confetti burst and toast feedback
   - "Say Hello →" action opening prefilled mailto
   - Quick message composer drafting formatted emails directly

8. **Guestbook**
   - Interactive doodle canvas and visitor notes
   - Notes are saved locally in the visitor's browser

9. **Footer**
   - Minimalist copyright (`© 2026 Hasrat Marwaha. All rights reserved.`)
   - Quick navigation links & animated "Back to Top" button

10. **Motion & UX Polish**
    - Smooth scrolling powered by **Lenis**
    - Trailing custom cursor (automatically disabled on touch devices)
    - Scroll progress bar along the top edge
    - Editorial page preloader

---

## 🛠 Tech Stack

- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **3D Graphics**: [Three.js](https://threejs.org/) + [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) + [@react-three/drei](https://github.com/pmndrs/drei)
- **Smooth Scroll**: [Lenis](https://lenis.darkroom.engineering/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Effects**: [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)

---

## 🚀 Getting Started

### Install Dependencies
```bash
npm install
```

### Run Locally (Development Server)
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```
Open [http://localhost:4173](http://localhost:4173) in your browser.


### Shared guestbook

The notebook uses the `guestbook_entries` Supabase table for notes and PNG doodles. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in your deployment environment. For a new project, run `supabase/guestbook.sql` in the Supabase SQL editor. Review existing table policies if you already have a guestbook.

Without these variables, entries are stored in the current browser and cannot be seen by other visitors. The notebook refreshes shared entries every 30 seconds while visible and also provides a Refresh button.
