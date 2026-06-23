Full Vertical Slice Prompts (Ready to paste into LLM / builder)
🚀 VS-01: SaaS Landing Page (Tasteskill Applied)
🎯 Prompt

Build a production-ready vertical slice for BDMS SaaS Landing Page (RaktSeva) using Next.js (App Router) + Tailwind v4.

1. User Story

Guest user lands on the website, understands value, trusts system, and clicks “Get Started / Find Blood / Register as Donor”.

2. Design System (MANDATORY - tasteskill)
Reading this as: B2B healthcare SaaS landing for trust-first audience, clean minimal design
DESIGN_VARIANCE: 5
MOTION_INTENSITY: 3
VISUAL_DENSITY: 3

Constraints:

No AI purple gradients
Use healthcare palette (red accent + neutral slate)
Sans-serif (Geist / Inter acceptable)
No glassmorphism
3. Sections (Frontend)
Hero (Above fold)
Headline: “Save Lives Faster with Smart Blood Management”
Subtext (≤20 words)
CTA: “Search Blood” (primary), “Register as Donor” (secondary)
Right side: real image (blood donation / hospital)
Below Hero
Trusted by (logos placeholder)
Features (3–4 cards):
Donor Management
Real-time Inventory
Emergency Requests
How it Works (3 steps)
Camp Promotion Section
CTA Banner
Footer
4. UI States
Loading skeleton (hero + cards)
Empty states (no camps / no data)
Error banner (mock)
5. Backend (Mock)
No real backend
Static JSON:
camps[]
testimonials[]
stats (donors, units, etc.)
6. API Contracts (Mock)
GET /api/public/camps
GET /api/public/stats
7. DB Schema (Mock)
camps(id, name, date, location, capacity)
stats(total_donors, total_units)
8. TDD
Hero renders without overflow
CTA visible above fold
Sections responsive
9. Edge Cases
No camps
Long text overflow
Mobile layout collapse
🔍 VS-02: Public Blood Availability Search
🎯 Prompt

Build a vertical slice for Public Blood Availability Search.

1. User Story

Guest searches blood by group + city and sees available units.

2. Frontend
Search UI
Dropdown: Blood Group
Input: City
Button: “Search”
Results Table
Columns:
Blood Group
Component
Units Available
Location
Status
3. UI States
Loading (table skeleton)
Empty: “No blood available”
Error: “Service unavailable”
4. Backend (Mock)
JSON dataset of inventory
5. API
GET /api/public/inventory?group=O+&city=Pune
6. DB Schema
inventory(id, blood_group, component, units, location, status)
7. Logic
Filter by group + city
Basic compatibility (optional mock)
8. Edge Cases
Invalid group
No results
Large dataset pagination
🏕️ VS-03: Camp Discovery & Listing
🎯 Prompt

Build a vertical slice for Blood Donation Camp Listing.

1. User Story

User browses upcoming camps and registers.

2. Frontend
Camp Cards
Name
Date
Location
Capacity
CTA: “Register”
Filters
City
Date
3. UI States
Empty: “No upcoming camps”
Loading skeleton cards
4. Backend (Mock)
camps: [
 { id, name, date, location, slots, registered }
]
5. API
GET /api/camps
POST /api/camps/register
6. DB Schema
camps(id, name, date, location, capacity)
registrations(id, user_id, camp_id)
7. Edge Cases
Full camp
Duplicate registration
Past date
🧾 VS-04: Donor Registration Entry (Pre-Signup)
🎯 Prompt

Build a vertical slice for Donor Registration Entry Flow.

1. User Story

Guest fills form → proceeds to signup.

2. Frontend
Multi-step Form

Step 1:

Name
Age
Gender

Step 2:

Blood Group
Phone
City

Step 3:

Health questionnaire (basic)

CTA: “Continue to Signup”

3. UI States
Validation errors
Progress indicator
Save draft (optional mock)
4. Backend (Mock)
Store temp data in local state
5. API
POST /api/donor/pre-register
6. DB Schema
pre_donors(id, name, age, blood_group, phone, city)
7. Edge Cases
Invalid phone
Underage donor
Missing fields
🔐 VS-05: Signup (Multi-role + OTP Mock)
🎯 Prompt

Build a vertical slice for Signup System with Role Selection.

1. User Story

User signs up → selects role → enters dashboard.

2. Frontend
Signup Form
Phone / Email
Password (optional)
Role dropdown:
Donor
Hospital
Staff (restricted mock)
OTP Screen
6-digit input
“Verify”
3. UI States
Loading (OTP sending)
Invalid OTP
Success redirect
4. Backend (Mock)
users: [
 { id, role, phone, verified }
]
5. API
POST /api/auth/signup
POST /api/auth/verify-otp
6. Logic
Fake OTP: always 123456
Store session in localStorage
7. Security (Mock)
Role-based redirect:
Donor → /donor/dashboard
Hospital → /hospital/dashboard
8. Edge Cases
Duplicate user
Wrong OTP
Invalid role
⚠️ Important Insight (Don’t Miss This)

👉 These 5 slices = 70% of your demo success

Because:

Client first impression = Landing + Search
Conversion = Signup + Registration
Trust = Camp + availability