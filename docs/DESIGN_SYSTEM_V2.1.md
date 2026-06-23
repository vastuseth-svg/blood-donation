# RaktSeva Design System v2.1 (Healthcare SaaS Specification)

This specification defines the premium, modern, trust-first design system for **RaktSeva**. It is optimized for operational medical systems, balancing high readability for clinical users, trust signals for government agencies, and clear engagement for voluntary donors.

---

## 1. Visual Style & Color Tokens

The visual tone is **calm, clean, and highly professional**. Spacing, depth, and typography do the work of establishing hierarchy, rather than noisy backgrounds, illustrative patterns, or heavy borders.

### CSS Custom Properties
```css
:root {
  /* Spacings (80px Vertical Scale / 5rem base) */
  --rhythm-y: 5rem; /* 80px */
  
  /* Background Layers */
  --background: #fafbfd;
  --foreground: #090d16;
  --card-bg: #ffffff;
  --card-fg: #090d16;
  --border-color: #e2e8f0;
  --text-muted: #64748b;

  /* RaktSeva Brand Palette */
  --primary: #dc2626;        /* red-600 (Primary Brand Action) */
  --primary-hover: #b91c1c;  /* red-700 */
  --success: #059669;        /* emerald-600 (Healthy supply/Available states) */
  --warning: #d97706;        /* amber-600 (Low stock / Attention alert) */
  --info: #2563eb;           /* blue-600 (Info / System status) */
  --danger: #dc2626;         /* red-600 */
  --critical: #991b1b;       /* red-800 (Emergency demand allocation) */
}
```

### Tailwind Config v4 Theme Extensions
```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card-bg);
  --color-card-foreground: var(--card-fg);
  --color-border-custom: var(--border-color);
  --color-muted-custom: var(--text-muted);

  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-info: var(--info);
  --color-danger: var(--danger);
  --color-critical: var(--critical);
}
```

---

## 2. Typography Specification

To improve reading speed and reduce clinical cognitive load, text bodies are limited to **60–70 characters width** (`max-w-[65ch]`) and rendered with high-contrast type scales.

| Token | CSS Class Utility | Target | Specifications |
| :--- | :--- | :--- | :--- |
| **Display** | `text-display` | Hero Title | `font-size: 3.75rem`, `font-weight: 800`, `letter-spacing: -0.025em` (tight tracking) |
| **H1** | `text-h1` | Section Titles | `font-size: 2.25rem`, `font-weight: 700` |
| **Body** | `text-body-custom` | General copy | `font-size: 1rem`, `line-height: 1.625` (relaxed), `max-width: 65ch` |
| **Label** | `text-label-custom`| Form headings | `font-size: 0.875rem`, `font-weight: 500` |
| **Caption** | `text-caption-custom` | Compliance notes | `font-size: 0.75rem`, `color: var(--text-muted)` |

---

## 3. Card System Definition

Cards use subtle box-shadows rather than hard borders to organize data, establishing three layout tiers:

### Default Card
Neutral informational panels. Solid border, no hover lift.
*   **Tailwind classes**: `bg-card border border-border-custom rounded-2xl p-6 shadow-sm`

### Featured Card
High-emphasis highlights. A top brand border strip separates it visually from general lists.
*   **Tailwind classes**: `bg-card border border-primary/30 shadow-[0_4px_20px_rgba(220,38,38,0.04)] relative before:absolute before:top-0 before:left-0 before:right-0 before:h-1.5 before:bg-primary before:rounded-t-2xl p-6`

### Interactive Card
Used for interactive buttons or links. Lift on hover with shadow expansion.
*   **Tailwind classes**: `bg-card border border-border-custom rounded-2xl p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md hover:border-primary/25 hover:ring-1 hover:ring-primary/10`

---

## 4. Tailwind CSS Component Examples

### A. Primary Action Button
```tsx
<button className="inline-flex items-center justify-center font-semibold rounded-xl px-7 py-3.5 text-base transition-all duration-200 bg-red-600 hover:bg-red-750 text-white shadow-lg shadow-red-650/15 hover:shadow-red-650/25 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:outline-none disabled:opacity-50 active:scale-[0.98] select-none">
  Search Blood
</button>
```

### B. Standard Input (With Error Alert)
```tsx
<div className="w-full text-left">
  <label htmlFor="donor-phone" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
    Mobile Number
  </label>
  <input
    type="tel"
    id="donor-phone"
    placeholder="e.g. 9876543210"
    className="w-full rounded-lg border border-red-600/40 bg-red-600/5 text-red-600 px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-1 focus:ring-red-650"
  />
  <p className="text-red-600 text-xs mt-1.5 font-semibold">Phone number must be exactly 10 digits.</p>
</div>
```

### C. O- Pulse Blood Group Badge
```tsx
<span className="w-11 h-11 text-sm font-black inline-flex items-center justify-center rounded-full select-none shrink-0 font-sans border bg-red-600 text-white border-red-600 shadow-[0_0_12px_rgba(220,38,38,0.55)] animate-pulse">
  O-
</span>
```

---

## 5. Layout & Split Hero Blueprints

```mermaid
graph TD
    A[Background Layer - Slow Animated Particles] --> B[Section Wrapper Surface - py-20]
    B --> C[Card Components - Layered Depth]
    C --> D[Clinical Interactive Elements]
```

### Split Hero Grid Structure
The hero is split into two layout sections inside a `max-w-7xl` container:
- **Left Column (width: 6/12)**: Contains high-contrast headings, a description paragraph (`max-w-[65ch]`), and prominent CTAs side-by-side.
- **Right Column (width: 6/12)**: Dynamic background stack with the canvas animation, a main visual wrapper, and absolute-positioned **floating data stat cards** simulating live status overlays.

---

## 6. Motion & Animation Implementation Notes

### Background Animation: Floating "Cell-like" Particles
- **Implementation**: HTML5 Canvas with low-density rendering.
- **Opacity parameters**: Cells draw with alpha bounds `0.15 - 0.35` on HSL/HSLA red fills.
- **Reduced motion**:
  ```ts
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motionQuery.matches) {
    // Draw cells once at static positions, then completely bypass requestAnimationFrame loops
  }
  ```
- **Visibility state**:
  ```ts
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId); // Stop render loops completely when tab is blurred/inactive
    } else {
      frameId = requestAnimationFrame(animate); // Resume loops
    }
  });
  ```
- **Cursor deflection**: Proximity calculation pushes drifting particles away from CTA coordinates when the pointer is within a `210px` radius.

### General UI Transitions
- **Timing function**: `cubic-bezier(0.16, 1, 0.3, 1)` (smooth deceleration).
- **Interactive scaling bounds**: Maximum click scaling is restricted to `0.98` (depression) and card scaling is capped at `1.01` to maintain professional medical tone.
