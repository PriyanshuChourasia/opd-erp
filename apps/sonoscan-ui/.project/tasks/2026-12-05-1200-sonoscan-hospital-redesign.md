# Task: Sonoscan Hospital full-site redesign

## Objective

Redesign the existing `sonoscan-ui` application around the verified identity and
content of <https://sonoscanhospital.com>, delivering a substantially more modern,
premium and interactive hospital website without breaking existing functionality.

## Requirements

- Inspect the reference site and its accessible pages.
- Preserve real Sonoscan identity, history, specialities, locations and doctors.
- Redesign every existing route, layout, component and responsive state.
- Add sophisticated but purposeful motion and micro-interactions.
- Preserve API contracts, environment variables and working flows.
- Never invent medical content, doctors, certifications, statistics or testimonials.
- Run, render and visually refine the application.
- Update AGENTS.md.

## Task breakdown

### 1. Reference and content research

- Status: COMPLETED
- Source: sonoscanhospital.com homepage, about-us.php, sono-doctors.php, contact-us.php
- Output: `src/data/hospital.ts` with verified departments, doctors, timeline,
  network locations, technology, insurance and contact details.
- Verification: content cross-checked against fetched reference pages on 2026-12-05.

### 2. Project audit and baseline

- Status: COMPLETED
- Baseline `npm run check-types` and `npm run build` passed before changes.
- Existing routes, data hooks, forms, Axios layer and environment config preserved.

### 3. Design system and global shell

- Status: COMPLETED
- Files: `src/index.css`, `src/components/common/logo.tsx`,
  `src/components/common/reveal.tsx`, `src/components/layout/*`,
  `src/config/navigation.ts`, `src/components/common/page-header.tsx`,
  `src/components/common/section-heading.tsx`
- Result: warm paper/ink-teal/copper system, editorial serif scale, scroll reveal,
  route transition, scroll progress, new utility bar, navigation and footer.

### 4. Homepage redesign

- Status: COMPLETED
- Files: `src/features/home/*`
- Result: hospital hero, search band, care pathways, six specialities, verified
  1990–today timeline, doctor preview, redesigned diagnostics catalogue,
  home collection, network and contact CTA.
- Removed fabricated testimonial, journal and app-promo sections from the homepage.

### 5. New verified pages

- Status: COMPLETED
- Added `/doctors` and `/specialities` with verified content and search/filtering.
- Files: `src/features/doctors/*`, `src/features/specialities/*`, routes.

### 6. Existing route redesign

- Status: COMPLETED
- About page rewritten around verified history and mission.
- Contact page uses real hospital phone, email and address.
- Centres page separates verified network from sample locator.
- Test/package/condition cards and detail mastheads restyled.
- Legal copy corrected to describe the prototype accurately.
- Metadata and JSON-LD added.

### 7. Motion and interaction

- Status: COMPLETED
- IntersectionObserver reveals, page enter transition, scroll progress, hero image
  scale, floating cards, service ticker, hover lift, image zoom, active nav states.
- Reduced-motion fallbacks implemented.

### 8. Visual and technical verification

- Status: COMPLETED
- `npm run build`: passed. Only the pre-existing >500 kB chunk warning remains.
- `npm run check-types`: passed.
- `npm run lint`: passed with zero warnings.
- Desktop screenshots: homepage, doctors, specialities, about, contact, centres,
  tests, packages, detail pages, home collection, reports, upload, privacy and
  not-found states rendered and reviewed.
- Mobile CDP audit at a true 390 × 844 viewport: all 17 audited routes report
  `scrollWidth = 390`, so there is no horizontal overflow.
- Mobile menu and booking dialog opened successfully; all routes returned exactly
  one `h1` and zero console errors.
- Route metadata updates correctly for catalogue detail pages.
- Illustrative imagery is labelled in the hero and in the supporting sections.

## Issues and decisions

- The existing site was a diagnostic product concept with sample centres and
  fictional testimonials. Those were replaced or removed from public navigation.
- The diagnostic catalogue remains because it is working functionality, but stays
  explicitly labelled as sample data.
- No new runtime dependencies were added.
- Illustrative stock-style images are labelled as not being Sonoscan facilities.
