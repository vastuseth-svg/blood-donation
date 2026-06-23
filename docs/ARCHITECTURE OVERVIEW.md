🧠 ARCHITECTURE OVERVIEW
🏗️ Architecture Style

Frontend-first SaaS (Demo Mode Ready)

Next.js App Router (RSC + Client split)
Mock API layer (replaceable later)
RBAC routing layer
Central mock data engine
🧩 Key Principles
Separate Public vs App
Role-based dashboards isolated
Mock API behaves like real backend
Everything replaceable with real backend later
📁 ROOT FOLDER STRUCTURE
bdms-saas/
│
├── app/                      # Next.js App Router
├── components/               # Shared UI components
├── features/                 # Feature-based modules (VERY IMPORTANT)
├── lib/                      # Core logic (auth, api, utils)
├── mock/                     # Mock data + demo engine
├── hooks/                    # Custom hooks
├── store/                    # Global state (Zustand)
├── types/                    # TypeScript types
├── config/                   # App config (roles, routes)
├── styles/                   # Global styles
├── public/                   # Assets
🔥 1. APP ROUTING STRUCTURE (CRITICAL)
app/
│
├── (public)/                 # Public routes (VS-01 to VS-04)
│   ├── page.tsx              # Landing
│   ├── search/               # VS-02
│   ├── camps/                # VS-03
│   ├── donor-entry/          # VS-04
│
├── (auth)/                   # VS-05
│   ├── login/
│   ├── signup/
│   ├── verify-otp/
│
├── (app)/                    # Protected SaaS app
│   ├── donor/
│   ├── hospital/
│   ├── staff/
│   ├── admin/
│
├── layout.tsx
├── globals.css
🧩 2. FEATURE-BASED MODULES (MOST IMPORTANT)
features/
│
├── landing/                  # VS-01
│   ├── components/
│   ├── sections/
│   ├── hooks/
│
├── search/                   # VS-02
│   ├── components/
│   ├── api/
│   ├── hooks/
│
├── camps/                    # VS-03
│   ├── components/
│   ├── api/
│
├── donor-entry/              # VS-04
│   ├── components/
│   ├── form/
│   ├── validation/
│
├── auth/                     # VS-05
│   ├── components/
│   ├── api/
│   ├── hooks/
│
├── shared/                   # Cross-feature reusable
│   ├── components/
│   ├── ui/

👉 This is NOT optional.
Without feature separation → your project becomes unmaintainable.

🔐 3. AUTH + RBAC ARCHITECTURE
lib/
│
├── auth/
│   ├── getSession.ts
│   ├── roleGuard.ts
│   ├── redirectByRole.ts
│
├── api/
│   ├── client.ts            # fetch wrapper
│   ├── endpoints.ts
🔁 Role Flow
Login → Session → Role → Redirect

Donor → /donor
Hospital → /hospital
Staff → /staff
🧠 Role Config
// config/roles.ts
export const ROLE_ROUTES = {
  donor: "/donor",
  hospital: "/hospital",
  staff: "/staff",
};
🎭 4. MOCK DATA ENGINE (YOUR SECRET WEAPON)
mock/
│
├── data/
│   ├── users.ts
│   ├── inventory.ts
│   ├── camps.ts
│
├── api/
│   ├── auth.ts
│   ├── search.ts
│   ├── camps.ts
│
├── scenarios/
│   ├── emergency.ts
│   ├── normal.ts
🔥 Why this matters

Instead of fake UI → you simulate:

Real blood inventory
Real camp capacity
Real user roles

👉 This is what makes your demo feel REAL

🌐 5. API LAYER (MOCK → REAL READY)
lib/api/
│
├── client.ts
├── public.ts
├── auth.ts
├── inventory.ts
├── camps.ts
Example
// lib/api/inventory.ts
export const getInventory = async (filters) => {
  return mockInventory(filters); // later replace with real API
};
🧠 6. STATE MANAGEMENT
store/
│
├── authStore.ts
├── uiStore.ts
├── demoStore.ts
Example
authStore:
- user
- role
- isAuthenticated
🎣 7. HOOKS STRUCTURE
hooks/
│
├── useAuth.ts
├── useRole.ts
├── useInventory.ts
├── useCamps.ts
🧩 8. COMPONENT ARCHITECTURE
components/
│
├── ui/                      # buttons, inputs
├── layout/                  # navbar, footer
├── states/                  # loading, empty, error
🧪 9. DEMO MODE LAYER (ADVANCED)
mock/scenarios/
│
├── emergency.ts
├── low-stock.ts
├── high-demand.ts
Example
// emergency.ts
export const emergencyScenario = {
  bloodGroup: "O-",
  units: 1,
  urgency: "high"
};
🧭 10. FULL FLOW (HOW EVERYTHING CONNECTS)
Landing (VS-01)
   ↓
Search (VS-02)
   ↓
Camp (VS-03)
   ↓
Donor Entry (VS-04)
   ↓
Signup (VS-05)
   ↓
Role-based Dashboard
⚠️ CRITICAL MISTAKES TO AVOID

❌ Mixing public + app UI
❌ No feature separation
❌ Hardcoding UI data
❌ No RBAC layer
❌ No mock API abstraction