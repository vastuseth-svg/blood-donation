
# 🧪 PHASE 5 — STAFF / TECHNICIAN

## Vertical Slice Prompts (VS-16 → VS-20)

---

# 🧱 VS-16: Staff Dashboard (Operations Overview)

### 🎯 Prompt

Build a production-ready vertical slice for **Staff Dashboard (Blood Bank Operations)**.

---

## 1. User Story

Staff logs in and sees today’s operational workload: donors, tests, inventory.

---

## 2. Frontend

### Dashboard Sections

#### 👥 Today’s Donors

* List of scheduled donors
* Status: Waiting / Checked-in / Completed

#### 🧪 Pending Lab Tests

* Units waiting for testing

#### 🩸 Inventory Summary

* Total units by blood group

#### ⚡ Quick Actions

* “Check-in Donor”
* “Add Test Result”
* “Manage Inventory”

---

## 3. UI States

* Empty (no donors today)
* Loading cards
* Alert (test backlog)

---

## 4. Backend (Mock)

```ts
staffDashboard = {
  donorsToday,
  pendingTests,
  inventorySummary
}
```

---

## 5. API

```ts
GET /api/staff/dashboard
```

---

## 6. Logic

* Highlight delays (pendingTests > threshold)
* Show real-time counts (mock)

---

## 7. DB Schema

```sql
donations(id, donor_id, status)
tests(id, donation_id, status)
inventory(id, blood_group, units)
```

---

## 8. Edge Cases

* No donors
* High backlog
* Data mismatch

---

---

# 🧍 VS-17: Donor Check-in + Donation Recording

### 🎯 Prompt

Build a vertical slice for **Donor Check-in + Blood Collection Recording**.

---

## 1. User Story

Staff checks in donor and records donation details.

---

## 2. Frontend

### Check-in Flow

#### Step 1: Search Donor

* Input: phone / ID

#### Step 2: Verify Details

* Name
* Blood group
* Eligibility

#### Step 3: Record Donation

* Units collected
* Collection type
* Notes

CTA: “Complete Donation”

---

## 3. UI States

* Donor not found
* Not eligible warning
* Success confirmation

---

## 4. Backend (Mock)

```ts
recordDonation(donorId, units)
```

---

## 5. API

```ts
POST /api/staff/checkin
POST /api/staff/donation
```

---

## 6. Logic

* Block if:

  * Not eligible
* On success:

  * Create donation record
  * Move to testing queue

---

## 7. DB Schema

```sql
donations(id, donor_id, units, status)
```

---

## 8. Edge Cases

* Duplicate check-in
* Wrong donor
* Invalid units

---

---

# 🧬 VS-18: Lab Test Entry (TTI + Results)

### 🎯 Prompt

Build a vertical slice for **Lab Testing Entry System (TTI Screening)**.

---

## 1. User Story

Technician records test results for collected blood.

---

## 2. Frontend

### Test Entry Form

Fields:

* Donation ID
* HIV: Positive / Negative
* HBV: Positive / Negative
* HCV: Positive / Negative
* Remarks

CTA: “Submit Results”

---

## 3. UI States

* Pending test list
* Success toast
* Failed validation

---

## 4. Backend (Mock)

```ts
testResults = {
  donationId,
  hiv,
  hbv,
  hcv
}
```

---

## 5. API

```ts
POST /api/staff/tests
GET /api/staff/tests/pending
```

---

## 6. Logic

* If ANY test positive:
  → mark donation = rejected
* Else:
  → move to inventory

---

## 7. DB Schema

```sql
tests(id, donation_id, hiv, hbv, hcv, status)
```

---

## 8. Edge Cases

* Missing results
* Invalid values
* Duplicate test entry

---

---

# 📦 VS-19: Inventory Management View

### 🎯 Prompt

Build a vertical slice for **Blood Inventory Management System**.

---

## 1. User Story

Staff monitors and manages available blood units.

---

## 2. Frontend

### Inventory Table

Columns:

* Blood Group
* Component
* Units Available
* Status (Normal / Low / Critical)

### Actions

* Adjust units
* View history

---

## 3. UI States

* Low stock warning
* Empty inventory
* Loading

---

## 4. Backend (Mock)

```ts
inventory = [
 { group, component, units }
]
```

---

## 5. API

```ts
GET /api/inventory
PUT /api/inventory/update
```

---

## 6. Logic

* Status rules:

  * <5 → critical
  * <10 → low

---

## 7. DB Schema

```sql
inventory(id, blood_group, component, units)
```

---

## 8. Edge Cases

* Negative units
* Concurrent updates
* Mismatch with donations

---

---

# 🧩 VS-20: Component Preparation Flow

### 🎯 Prompt

Build a vertical slice for **Blood Component Separation System**.

---

## 1. User Story

Technician separates whole blood into components (RBC, Plasma, Platelets).

---

## 2. Frontend

### Component Flow

* Select donation
* Choose components:

  * RBC
  * Plasma
  * Platelets
* Define units split

CTA: “Process Components”

---

## 3. UI States

* No eligible donations
* Success confirmation
* Validation error

---

## 4. Backend (Mock)

```ts
components = [
 { type: "RBC", units }
]
```

---

## 5. API

```ts
POST /api/staff/components
```

---

## 6. Logic

* Only tested + approved blood allowed
* Split units across components
* Update inventory

---

## 7. DB Schema

```sql
components(id, donation_id, type, units)
```

---

## 8. Edge Cases

* Over-allocation
* Untested blood
* Invalid split

---

---

# 🧠 HOW PHASE 5 CONNECTS

```text
Donor Booking (Phase 3)
   ↓
Check-in (VS-17)
   ↓
Testing (VS-18)
   ↓
Component Split (VS-20)
   ↓
Inventory Update (VS-19)
   ↓
Hospital Request (Phase 4)
```

---

# 🔥 THIS IS YOUR SYSTEM’S CORE STORY

👉 Donor gives blood
👉 Staff processes it
👉 Inventory updates
👉 Hospital consumes it

---

# ⚠️ CRITICAL INSIGHT

Most demos FAIL here because:

❌ No backend logic simulation
❌ No flow between modules
❌ Just static dashboards

---

# ✅ YOUR ADVANTAGE

If you build this phase properly:

* Client sees **operations reality**
* Not just UI → **system thinking**

---

