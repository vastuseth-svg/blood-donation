
🔐 PHASE 2 — AUTHENTICATION CORE
Vertical Slice Prompts (VS-05 → VS-07)

You already have VS-05 (Signup), but now I’ll upgrade it + add missing core slices.

🧱 VS-05 (UPGRADED): Signup System (Multi-role + OTP + Session)
🎯 Prompt

Build a production-ready vertical slice for Signup System with OTP + Role Selection + Session Initialization.

1. User Story

User signs up using phone/email, verifies OTP, selects role, and gets authenticated session.

2. Frontend
Signup Screen
Inputs:
Phone / Email
Password (optional for demo)
Role selector:
Donor
Hospital
Staff (disabled or hidden)
CTA: “Send OTP”
OTP Screen
6-digit input
Timer (30s resend)
CTA: “Verify OTP”
Success State
“Account created successfully”
Auto redirect based on role
3. UI States
Loading (sending OTP)
Invalid OTP
Expired OTP
Success redirect
4. Backend (Mock Engine)
users = [
  {
    id,
    phone,
    role,
    isVerified,
    createdAt
  }
]
5. API Contracts
POST /api/auth/signup
REQ: { phone, role }
RES: { success: true }

POST /api/auth/send-otp
REQ: { phone }
RES: { otpSent: true }

POST /api/auth/verify-otp
REQ: { phone, otp }
RES: { token, user }
6. Logic
OTP = 123456 (static for demo)
On verify:
Create session
Store in localStorage
Update Zustand store
7. DB Schema (Mock)
users(id, phone, role, is_verified, created_at)
sessions(id, user_id, token, expires_at)
8. TDD
OTP input validates length = 6
Redirect happens correctly per role
Session persists on refresh
9. Edge Cases
Duplicate signup
Invalid OTP
Session expired
🔑 VS-06: Login + Session Handling + Role Routing
🎯 Prompt

Build a vertical slice for Login System with Session Persistence and Role-Based Redirects.

1. User Story

Returning user logs in and is redirected to correct dashboard with persistent session.

2. Frontend
Login Screen
Phone / Email input
Password OR OTP login toggle
CTA: “Login”
Session Behavior
Auto-login if session exists
Logout button
3. UI States
Loading login
Invalid credentials
Session expired → redirect to login
4. Backend (Mock)
login(phone) → find user → return session token
5. API
POST /api/auth/login
REQ: { phone }
RES: { token, user }

GET /api/auth/session
RES: { user, valid }
6. Session Strategy
Store token in:
localStorage (demo)
Hydrate Zustand store on app load
7. Role Routing Logic
if (role === "donor") redirect("/donor");
if (role === "hospital") redirect("/hospital");
if (role === "staff") redirect("/staff");
8. Edge Cases
User not found
Corrupt session
Manual URL access
🛡️ VS-07: RBAC Guard + Protected Routes System
🎯 Prompt

Build a vertical slice for Role-Based Access Control (RBAC) + Route Protection Layer.

1. User Story

User can only access routes allowed for their role. Unauthorized access is blocked.

2. Frontend
Protected Layout Wrapper
<ProtectedRoute allowedRoles={["donor"]}>
  <DonorDashboard />
</ProtectedRoute>
3. Behavior
If not logged in → redirect /login
If wrong role → redirect to own dashboard
If valid → render page
4. RBAC Config
export const ROLE_PERMISSIONS = {
  donor: ["/donor"],
  hospital: ["/hospital"],
  staff: ["/staff"]
};
5. Middleware (Next.js)
// middleware.ts
- check token
- check role
- allow / block
6. Backend (Mock)
Decode session token
Return role
7. API
GET /api/auth/me
RES: { user, role }
8. TDD
Unauthorized user blocked
Correct role allowed
Redirect logic correct
9. Edge Cases
Role tampering
Expired session
Direct URL access
🧠 HOW THESE 3 SLICES WORK TOGETHER
Signup → OTP → Session Created
       ↓
Login → Session Restore
       ↓
RBAC → Route Protection
       ↓
Dashboard Access
🔥 CRITICAL INSIGHT

👉 Most demos fail HERE because:

They fake auth UI only ❌
No real session logic ❌
No role separation ❌