---
name: GourmetTable
description: Purple restaurant reservations, from an atmospheric welcome to clear daily operations.
colors:
  primary: "#7b39fc"
  primary-hover: "rgb(101 36 217)"
  dark: "#2b2344"
  paper: "#ffffff"
  canvas: "#f9f7fc"
  border: "#e4ddee"
  muted: "#756788"
  danger-surface: "#fff1f2"
  danger-border: "#fecdd3"
  danger-text: "#be123c"
typography:
  display: { fontFamily: "Instrument Serif, Georgia, serif", fontSize: "96px", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.025em" }
  headline: { fontFamily: "Instrument Serif, Georgia, serif", fontSize: "clamp(2.75rem, 5vw, 4.5rem)", fontWeight: 400, lineHeight: 1.04, letterSpacing: "-0.03em" }
  page: { fontFamily: "Instrument Serif, Georgia, serif", fontSize: "clamp(2.5rem, 4vw, 3.5rem)", fontWeight: 400, lineHeight: 1.12, letterSpacing: "-0.025em" }
  title: { fontFamily: "Manrope, sans-serif", fontSize: "18px", fontWeight: 600, lineHeight: 1.4 }
  body: { fontFamily: "Inter, sans-serif", fontSize: "16px", fontWeight: 400, lineHeight: 1.65 }
  label: { fontFamily: "Manrope, sans-serif", fontSize: "14px", fontWeight: 500, lineHeight: 1.4 }
  metadata: { fontFamily: "Inter, sans-serif", fontSize: "14px", fontWeight: 400, lineHeight: 1.65 }
  action: { fontFamily: "Cabin, sans-serif", fontSize: "16px", fontWeight: 500, lineHeight: 1.4 }
  figure: { fontFamily: "Manrope, sans-serif", fontSize: "32px", fontWeight: 600, lineHeight: 1.2, letterSpacing: "-0.025em" }
  status: { fontFamily: "Manrope, sans-serif", fontSize: "12px", fontWeight: 600, lineHeight: 1.4 }
rounded: { sm: "8px", md: "10px", lg: "12px", xl: "16px", pill: "9999px" }
spacing: { sm: "8px", md: "16px", lg: "24px", xl: "32px", panel: "28px", panel-mobile: "20px", page-top: "48px", page-bottom: "64px", page-top-mobile: "32px", page-bottom-mobile: "48px", section-gap: "48px", section-mobile: "64px", section-desktop: "96px" }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.paper}", typography: "{typography.action}", rounded: "{rounded.md}", padding: "12px 24px", height: "48px" }
  button-primary-hover: { backgroundColor: "{colors.primary-hover}" }
  button-secondary: { backgroundColor: "{colors.paper}", textColor: "{colors.dark}", typography: "{typography.action}", rounded: "{rounded.md}", padding: "12px 24px", height: "48px" }
  button-danger: { backgroundColor: "{colors.danger-surface}", textColor: "{colors.danger-text}", typography: "{typography.action}", rounded: "{rounded.md}", padding: "12px 24px", height: "48px" }
  button-compact: { rounded: "{rounded.md}", padding: "8px 16px", height: "40px" }
  button-icon: { rounded: "{rounded.md}", padding: "0", height: "44px", width: "44px" }
  button-dark: { backgroundColor: "{colors.dark}", textColor: "{colors.paper}", typography: "{typography.action}", rounded: "{rounded.md}", padding: "12px 24px", height: "48px" }
  button-light: { backgroundColor: "{colors.paper}", textColor: "{colors.dark}", typography: "{typography.action}", rounded: "{rounded.md}", padding: "12px 24px", height: "48px" }
  input: { backgroundColor: "{colors.paper}", textColor: "{colors.dark}", typography: "{typography.body}", rounded: "{rounded.md}", padding: "12px 16px", height: "48px" }
  availability-field: { backgroundColor: "{colors.paper}", textColor: "{colors.dark}", typography: "{typography.body}", rounded: "{rounded.md}", padding: "12px 16px", height: "54px" }
  card: { backgroundColor: "{colors.paper}", textColor: "{colors.dark}", rounded: "{rounded.xl}", padding: "28px" }
  navigation: { backgroundColor: "{colors.dark}", textColor: "{colors.paper}", typography: "{typography.label}" }
---
# Design System: GourmetTable

## Overview

**Creative North Star: "A place at the table"**

An atmospheric welcome leads into generous restaurant imagery and a direct reservation form. The public homepage is the visual reference for customer, staff and manager surfaces: the same four font roles, purple actions, white paper and pale lilac canvas continue into forms, diagrams and daily operations.

This records the shipped React interface, with [product scope](./README.md), [shared tokens](./src/styles/tokens.css), [shared styling](./src/styles/site.css) and [Tailwind mapping](./tailwind.config.js) as evidence. All interface copy is English and describes restaurant reservations. Use “reservation”, “dining time”, and “party size” consistently; never imply that sending a request confirms a table.

**Key Characteristics:**

- Full-frame video welcome and serif display headings.
- Purple actions, dark navigation and quiet operational surfaces.
- One typography hierarchy, control scale and panel treatment across every role.
- Visible interaction states and concise English interface copy.

## Colors

### Primary
Vivid purple identifies primary actions, links, focus and selected controls. Shared button hover uses the darker brand step; [hero controls](./src/components/home/hero.css) retain their own hover variant.

### Neutral
Deep violet anchors text, the availability section, navigation and footer. White surfaces sit on pale lilac, with muted violet text and soft borders. Preserve the separate warning, success, error and booking-state palettes in [StateBadge](./src/components/ui/StateBadge.tsx).

**The Status Meaning Rule.** Brand purple must not replace the distinct semantic colors of booking and feedback states.

## Typography

**Display:** Instrument Serif. **UI/navigation:** Manrope. **Actions:** Cabin. **Body:** Inter. Fonts load through [the document head](./index.html).

The four font roles follow the user’s design brief and remain intentional across the application. English display headings use Instrument Serif; italic emphasis is reserved for the hero. The interface uses British English spelling and English date formats while preserving the restaurant’s time zone.

The [English hero](./src/components/home/VideoHero.tsx) keeps its existing responsive display treatment. Marketing section headings retain the serif headline role. Application page titles use the separate page role; section headings, card headings and modal titles use the sans-serif title role. Heading level alone must never assign serif type to every secondary heading.

Body and field text use the body role. Labels and table headers use the label role; helper copy, references and dates use metadata. KPI figures use tabular numerals in the figure role, while compact state badges use the status role. Actions keep the Cabin action role, including the smaller shared compact variant. The implementation lives in [shared typography and component styles](./src/styles/site.css), and computed examples across public, customer, staff and manager pages are recorded in the [consistency audit](./.impeccable/consistency/after/audit.json) and [current findings](./.impeccable/consistency/after/faults.json).

**The One Hierarchy Rule.** Use the same semantic font role on every route. Keep business copy at body or metadata size; do not use decorative monospace, black weights, tracked capitals or tiny text to signal importance.

**The Clear Action Rule.** Label an action by its outcome: “Check availability”, “Send reservation request”, and “Request cancellation”. Preserve names, notes, and reasons entered by users.

**Supporting copy.** Keep application headers to their title and actions. Omit UUIDs, record versions, repeated introductions and explanatory captions that restate a title or value. Preserve field labels, dates, contact details, status, error recovery, payment references and policy information needed to act.

**Heading punctuation.** Omit full stops from large display headings, including before a line break. Keep sentence punctuation in supporting descriptions and body copy.

## Layout

Shared containers cap at (1440px). Public and customer pages use gutters of (24px), then (60px) at desktop and (120px) at wide desktop. Operational workspaces use (24px) gutters with aligned navigation, content and footer edges to leave room for data. Application content uses the page top/bottom spacing scale, switching to the mobile values below (640px). Headers, toolbars and modal action rows wrap or stack around their content. The menu changes to desktop navigation at (1024px). Catalog grids adapt to a minimum card width (280px). Contain wide data tables and restaurant diagrams in their own horizontal scrollers.

The home hero fills at least one small viewport height. Its supplied CloudFront video remains fully opaque with no overlay or darkening layer, as explicitly required by the user; this requirement overrides skill aesthetic preferences. Keep its poster fallback and playback control from [VideoHero](./src/components/home/VideoHero.tsx).

## Elevation & Depth

Depth comes primarily from color changes, borders and imagery. Application panels and authentication forms have a quiet white surface and a soft full border; the standard panel has no shadow. Dropdowns and dialogs sit higher, and existing components may use the shared diffuse shadow where an elevated state needs it. The hero announcement pill and separate restaurant contact strip were removed at the user's request. Exact shadows and motion live in the [sidecar](./.impeccable/design.json).

## Shapes

Controls use the shared medium corner; photographs use larger corners and application panels use the shared extra-large corner. Status badges are pills. Preserve circular icon affordances where implemented; shared square icon buttons keep the control corner. Do not turn all rectangular actions into pills or nest panels for ordinary content grouping.

## Components

- **Buttons:** Shared purple primary, white secondary and semantic danger actions use the action role and a minimum height (48px). Compact table and toolbar actions use smaller text (14px) with a minimum height (40px), increasing to (44px) below (640px). Square icon actions are (44px). Dark and light alternatives remain available for marketing surfaces; the existing hero and navigation variants keep their own sizing. Hover/pressed translation is subtle, disabled controls fade, and focus outlines remain distinct on dark and light surfaces.
- **Fields:** White fill, soft border, a medium corner (10px), action-colored caret/focus, and body text (16px) at every width. Standard fields have a minimum height (48px); home availability fields retain the taller variant (54px). Textareas grow vertically from (104px). Keep explicit label associations and visible disabled/error states.
- **Cards:** Standard application panels use white paper, a full border, the extra-large corner (16px) and panel padding (28px), reduced to (20px) below (640px). Use content spacing or dividers inside a panel. [Authentication](./src/pages/auth/LoginPage.tsx) uses the same surface language with its existing form padding.
- **Tables and references:** Data tables use compact body text (14px), sans-serif headers and tabular numeric values. Reservation and staff tables define column widths; long notes and email addresses wrap within their own columns, while status badges, headers and action labels stay intact. Notes over 100 characters have a three-line preview and a keyboard-accessible expansion. Table panels have no inset padding. [TableScroll](./src/components/ui/TableScroll.tsx) adds a scroll hint and keyboard focus only when needed. Booking references wrap when needed. Keep compact semantic state badges separate from normal business copy.
- **Navigation and footers:** [Shared navigation](./src/components/layout/HeroNavbar.tsx) is transparent over the hero and dark on app routes. Home links jump to restaurant sections; customer routes show Home and My reservations with a Request a table action. Staff sign in to Reservations; Managers sign in to Dashboard and have seven direct workspace tabs. Visit website and Open workspace connect the two contexts. The account menu contains profile, preferences and sign-out. The mobile dialog mirrors these destinations and supports Escape, scroll locking and focus restoration. Reservation filters live in the URL; detail/back preserves the selected date, dining time, state, page and view. [Footer](./src/components/layout/Footer.tsx) keeps the full marketing layout on home; [AppLayout](./src/components/layout/AppLayout.tsx) selects the compact support footer elsewhere.
- **Table assignment:** [Shared picker](./src/components/staff/TableAssignmentPicker.tsx) shows seating availability for the selected dining time. Guests can request specific tables; staff explicitly select enough capacity in one area on one floor, or one private room, before confirming. Loading, retryable error and no-capacity states cannot confirm; the backend remains authoritative. The restaurant plan has 14 regular tables and three private rooms: P01 seats 8 on floor 1; P02 and P03 each seat 12 on floor 2.
- **Table plan:** [ReservationTablePlan](./src/components/staff/ReservationTablePlan.tsx) reads all reservations for its exact dining time independently of list filters and pagination. All-times view shows separate lunch and dinner plans; completed allocations remain occupied, and closed seating stays inactive. Loading and failure show unknown availability rather than available tables. List failures use [LoadError](./src/components/ui/LoadError.tsx) with an explicit retry instead of empty results.
- **Restaurant artwork:** The owner-supplied [ground-floor SVG](./src/assets/restaurant/floor-1.svg) and [upper-floor SVG](./src/assets/restaurant/floor-2.svg) are the source of the architecture and table geometry. Preserve their walls, doors, windows, furniture, facilities, evacuation routes and 1200 × 840 viewBox. [FloorPlanArtwork](./src/components/restaurant/FloorPlanArtwork.tsx) supplies native keyboard-accessible table targets and live API capacity/selection/availability; example selections and opacity in the original artwork never determine booking state. Keep diagram fonts aligned with the UI role, scope SVG pattern/marker IDs per instance, and retain the scroll hint and accessible table list on narrow screens.
- **Dialogs:** [Modal](./src/components/ui/Modal.tsx) uses a bounded, scrollable white panel, descriptive labeling, keyboard dismissal and restored focus.
- **Reservation history:** [TimelineView](./src/components/ui/TimelineView.tsx) uses the same labels, metadata and state badges as the rest of the app. Customer-facing history shows status, date and supplied notes. Projection versions, actor IDs, event IDs and transition diagnostics appear only when the existing mock feature is enabled.
- **Async content and imagery:** [Home content](./src/components/home/HomeContent.tsx) preserves loading, retryable error, empty and availability result states. Dining-space photos map normalized area names to garden, private or default imagery. Status meaning must survive color changes.
- **Motion:** Shared actions transition briefly (150ms); hero entrance lasts (700ms). Honor reduced motion by removing entrance/hover transforms and pausing automatic video playback.

## Do's and Don'ts

### Do:

- **Do** reuse the shared purple, dark, paper and canvas tokens across customer, staff and manager screens.
- **Do** carry the homepage’s font roles and shared control, panel and spacing scales into every application route.
- **Do** preserve visible focus, keyboard dismissal, focus restoration and reduced-motion behavior.
- **Do** keep real API loading, empty, error and success states visible.

### Don't:

- **Don't** darken, fade or place an overlay over the home hero video.
- **Don't** replace the explicitly requested four hero font roles or the serif hero treatment.
- **Don't** apply serif type to all secondary headings or introduce decorative monospace, black weights, tracked capitals or tiny business copy.
- **Don't** promise instant confirmation, hotel stays, demos, or support hours the application does not provide.

## Reservation deposits

[DepositPanel](./src/components/booking/DepositPanel.tsx) reuses the existing panel, typography, purple actions and semantic status colors. A plain white QR keeps its quiet zone, alongside the exact VND amount, bank/account/holder and copyable transfer reference. On mobile the QR stacks above instructions; expiry, unavailable, paid, reconciliation and refund states replace the payment prompt. The request summary discloses pricing before submission and states that seating still needs restaurant confirmation.
