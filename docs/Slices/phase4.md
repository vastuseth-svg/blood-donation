# 🏥 PHASE 4 — HOSPITAL / REQUESTER EXPERIENCE

## Vertical Slice Prompts (VS-12 → VS-15)

This role simulates:

* Blood demand
* Emergency workflows
* Inventory interaction

---

# 🧱 VS-12: Requester Dashboard

### 🎯 Prompt

Build a production-ready vertical slice for **Hospital / Requester Dashboard**.

---

## 1. User Story

Hospital user logs in and sees current requests, availability, and urgent alerts.

---

## 2. Frontend

### Dashboard Sections

#### 🩸 Active Requests

* List of ongoing blood requests
* Status: Pending / Approved / Issued

#### ⚠️ Emergency Alerts

* Highlight urgent shortages (e.g., O- low)

#### 📊 Quick Stats

* Total requests
* Fulfilled requests
* Pending requests

#### ⚡ Quick Actions

* “Create Request”
* “Check Availability”

---

## 3. UI States

* Empty (no requests yet)
* Loading cards
* Alert banner (critical shortage)

---

## 4. Backend (Mock)

```ts
requests = [
 { id, bloodGroup, units, status, urgency }
]
```

---

## 5. API

```ts
GET /api/requester/dashboard
RES: { requests, stats, alerts }
```

---

## 6. Logic

* Highlight:

  * urgency = "high"
  * low inventory triggers alert

---

## 7. DB Schema

```sql
requests(id, hospital_id, blood_group, units, status, urgency)
```

---

## 8. Edge Cases

* No requests
* All completed
* High emergency load

---

---

# 📝 VS-13: Blood Request Form

### 🎯 Prompt

Build a vertical slice for **Blood Request Creation Form**.

---

## 1. User Story

Hospital submits a request for blood units.

---

## 2. Frontend

### Form Fields

* Patient Name
* Blood Group
* Component (Whole / Platelets / Plasma)
* Units Required
* Urgency:

  * Normal
  * Urgent
  * Emergency
* Required By (date/time)

CTA: “Submit Request”

---

## 3. UI States

* Validation errors
* Loading submit
* Success confirmation

---

## 4. Backend (Mock)

```ts
createRequest(data) → store in mock DB
```

---

## 5. API

```ts
POST /api/requests
REQ: { bloodGroup, units, urgency }
RES: { requestId }
```

---

## 6. Logic

* Validate:

  * units > 0
  * valid blood group
* Tag urgency

---

## 7. DB Schema

```sql
requests(id, patient_name, blood_group, units, urgency, status)
```

---

## 8. Edge Cases

* Invalid blood group
* Missing fields
* Unrealistic units

---

---

# 🔎 VS-14: Compatibility Search + Unit Selection

### 🎯 Prompt

Build a vertical slice for **Blood Compatibility Search + Unit Selection**.

---

## 1. User Story

Hospital checks available compatible blood units and selects them for request.

---

## 2. Frontend

### Search Panel

* Selected Blood Group
* Show compatible groups

### Results Table

* Blood Group
* Component
* Units Available
* Location

### Selection

* Checkbox to select units
* “Reserve Units” CTA

---

## 3. UI States

* Loading inventory
* Empty (no stock)
* Warning (low stock)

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
GET /api/inventory/compatible?group=A+
POST /api/inventory/reserve
```

---

## 6. Logic

### Compatibility Rules (Mock)

* O- → universal donor
* AB+ → universal receiver

### Reservation

* Reduce available units

---

## 7. DB Schema

```sql
inventory(id, blood_group, component, units)
reservations(id, request_id, units)
```

---

## 8. Edge Cases

* No compatible units
* Partial availability
* Race condition (simulate)

---

---

# 📦 VS-15: Request Tracking + Status Flow

### 🎯 Prompt

Build a vertical slice for **Request Tracking System with Status Updates**.

---

## 1. User Story

Hospital tracks request lifecycle from submission to fulfillment.

---

## 2. Frontend

### Request Timeline

Steps:

* Submitted
* Under Review
* Approved
* Issued
* Completed

### Status View

* Current status badge
* Assigned units
* Expected fulfillment time

---

## 3. UI States

* Pending spinner
* Delayed warning
* Completed success

---

## 4. Backend (Mock)

```ts
requestStatus = [
 "submitted",
 "approved",
 "issued",
 "completed"
]
```

---

## 5. API

```ts
GET /api/requests/:id
PUT /api/requests/:id/status
```

---

## 6. Logic

* Simulate status updates (timer or manual trigger)
* Attach reserved units

---

## 7. DB Schema

```sql
requests(id, status, updated_at)
request_logs(id, request_id, status, timestamp)
```

---

## 8. Edge Cases

* Stuck request
* Cancelled request
* Partial fulfillment

---

---

# 🧠 HOW PHASE 4 CONNECTS

```text
Requester Dashboard (VS-12)
   ↓
Create Request (VS-13)
   ↓
Check Compatibility (VS-14)
   ↓
Track Request (VS-15)
```

---

# 🔥 DEMO MAGIC (VERY IMPORTANT)

👉 Combine Phase 3 + Phase 4:

* Donor donates blood
* Inventory updates
* Hospital requests blood
* Units get allocated

👉 This creates a **real story**:

> “Blood donated → stored → requested → used”

---

# ⚠️ CRITICAL INSIGHT

Most demos fail because:
❌ Request form is static
❌ No inventory interaction
❌ No lifecycle

You MUST show:
✅ Cause → Effect → Outcome

---

