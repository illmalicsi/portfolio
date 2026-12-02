# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Everyone. The portfolio is for a general public audience, not tuned to recruiters alone: peers, other developers, students, collaborators, clients, and curious visitors who want to see Ivan's projects and work.

## Product Purpose
Personal portfolio of Ivan Louie L. Malicsi (Davao City, Philippines), a 4th-year BS Computer Science student at Ateneo de Davao University and full-stack developer. It shows his projects, experience, writing and public GitHub activity, and lets anyone explore the work directly. Success: visitors can browse and play with the work, and reach him from the contact section.

## Positioning
Builds that are 3D, tactile and technically unusual, with applied AI, and a stated career direction toward Cloud Architect (currently studying AWS). Examples on hand: a browser horror game on raw Three.js with procedurally synthesized assets, a GPU wave-equation simulation in GLSL, and an in-browser WebAssembly SQL studio.

Lead with: (1) 3D and tactile UI, (2) AI projects, (3) Cloud Architect as his direction, shown as "Aspiring Cloud Architect" because he is still studying.

## Operating Context
Static React/Vite site, light and dark themes, hash-based blog article view, WebGL project previews, command palette, optional sound effects.

## Capabilities and Constraints
- Stack: React 19, TypeScript, Vite, Tailwind v4, three.js / @react-three/fiber, GSAP, Framer Motion, Lenis.
- Content and links (projects, timeline, blog posts, contact details, GitHub and LinkedIn) are preserved.
- Must keep: the project-list hover effect (hovering a project row dims the others and shows its WebGL image preview), the GitHub contributions section, and the blog (to be visually improved).
- Other features (cat, sound, command palette, dot field, theme toggle) were not named as must-keep; treat as open decisions to confirm during design.
- Cloud Architect is a goal, written as "Aspiring Cloud Architect". No cloud projects, certifications or experience are claimed.
- Owner preference (round 3): clean, modern, with good transitions. The blog list shows titles only, no previews.

## Brand Commitments
Name: Ivan Louie L. Malicsi. Existing wordmark/logo assets in `src/assets` (`logo.jpg`, `logo_me.png`). Visual identity is open to replacement.

## Evidence on Hand
Project data with images and architecture notes in `src/data/portfolioData.js` (Last Customer, PrismSQL Studio, QUINTESSENCE, DBEMB, Synapsy, CaloTrack, ASL Recognition, Tala Verde, among others). Hackathon blog posts in `src/data/hackathonBlogData.ts`. Personal and NASA photos in `src/assets`. No testimonials or client logos exist; none may be invented. Stats such as "5+ years" and "20+ projects" are Ivan's own claims already in the data.

## Product Principles
1. The work leads; the interface recedes and stays tactile.
2. Everything shown is real: no invented clients, certifications or metrics.
3. Interactive and 3D moments serve the work, and degrade gracefully (no hover, reduced motion, no WebGL).
4. Readable and usable for any visitor, on any device.

## Accessibility & Inclusion
No specific standard stated. Default to WCAG AA contrast, keyboard operability, and `prefers-reduced-motion` support.



