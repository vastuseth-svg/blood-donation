# 🧠 PHASE 6 — MEDICAL OFFICER

## Vertical Slice Prompts (VS-21 → VS-24)

---

# 🧱 VS-21: Medical Officer Dashboard

### 🎯 Prompt

Build a production-ready vertical slice for **Medical Officer Dashboard (Clinical Oversight Panel)**.

---

## 1. User Story

Medical officer logs in and sees flagged cases, pending approvals, and safety alerts.

---

## 2. Frontend

### Dashboard Sections

#### ⚠️ Critical Alerts

* Positive test cases
* Adverse events

#### 🧪 Pending Reviews

* Donations awaiting approval/rejection

#### 🏥 Emergency Requests

* Requests needing urgent approval

#### 📊 Summary

* Total approvals today
* Rejections
* Alerts count

---

## 3. UI States

* No alerts
* High alert (highlight red)
* Loading dashboard

---

## 4. Backend (Mock)

```ts
medicalDashboard = {
  alerts,
  pendingReviews,
  emergencyRequests
}
```

---

## 5. API

```ts
GET /api/medical/dashboard
```

---

## 6. Logic

* Flag:

  * positive test results
  * urgent requests

---

## 7. DB Schema

```sql
alerts(id, type, severity, related_id)
reviews(id, donation_id, status)
```

---

## 8. Edge Cases

* No pending reviews
* Too many alerts
* Data inconsistency

---

---

# 🚫 VS-22: Deferral Review System

### 🎯 Prompt

Build a vertical slice for **Donor Deferral Review & Decision System**.

---

## 1. User Story

Medical officer reviews rejected/flagged donors and decides deferral.

---

## 2. Frontend

### Deferral List

* Donor Name
* Reason:

  * Low hemoglobin
  * Positive TTI
  * Medical condition

### Decision Panel

* Approve donor
* Temporary deferral
* Permanent deferral

---

## 3. UI States

* No deferrals
* Decision success
* Validation errors

---

## 4. Backend (Mock)

```ts
deferrals = [
 { donorId, reason, status }
]
```

---

## 5. API

```ts
GET /api/medical/deferrals
POST /api/medical/deferrals/decision
```

---

## 6. Logic

* Update donor eligibility
* Trigger notification (mock)

---

## 7. DB Schema

```sql
deferrals(id, donor_id, reason, status)
```

---

## 8. Edge Cases

* Duplicate decisions
* Invalid reason
* Missing donor

---

---

# ⚡ VS-23: Emergency Request Approval

### 🎯 Prompt

Build a vertical slice for **Emergency Blood Request Approval System**.

---

## 1. User Story

Medical officer reviews emergency requests and approves/rejects them.

---

## 2. Frontend

### Emergency Request List

* Hospital Name
* Blood Group
* Units
* Urgency: Emergency

### Decision Actions

* Approve
* Reject
* Partial approve

---

## 3. UI States

* No emergency requests
* High urgency highlight
* Approval success

---

## 4. Backend (Mock)

```ts
emergencyRequests = [
 { id, hospital, group, units, urgency }
]
```

---

## 5. API

```ts
GET /api/medical/emergency
POST /api/medical/emergency/approve
```

---

## 6. Logic

* Check inventory before approval
* Allow partial allocation

---

## 7. DB Schema

```sql
requests(id, urgency, status)
approvals(id, request_id, decision)
```

---

## 8. Edge Cases

* No stock
* Partial availability
* Duplicate approvals

---

---

# 🩺 VS-24: Adverse Event / Hemovigilance Entry

### 🎯 Prompt

Build a vertical slice for **Adverse Event Reporting (Hemovigilance System)**.

---

## 1. User Story

Medical officer logs any adverse event related to donation or transfusion.

---

## 2. Frontend

### Event Form

* Event Type:

  * Donor reaction
  * Transfusion reaction
* Severity:

  * Mild / Moderate / Severe
* Description
* Related ID (donation/request)

CTA: “Submit Report”

---

## 3. UI States

* Validation error
* Success confirmation
* Empty state

---

## 4. Backend (Mock)

```ts
events = [
 { id, type, severity, description }
]
```

---

## 5. API

```ts
POST /api/medical/events
GET /api/medical/events
```

---

## 6. Logic

* Store event
* Flag high severity alerts

---

## 7. DB Schema

```sql
events(id, type, severity, related_id, created_at)
```

---

## 8. Edge Cases

* Missing data
* Invalid severity
* Duplicate entry

---

---

# 🧠 HOW PHASE 6 CONNECTS

```text
Staff Testing (Phase 5)
   ↓
Medical Review (VS-21)
   ↓
Deferral Decision (VS-22)
   ↓
Emergency Approval (VS-23)
   ↓
Event Monitoring (VS-24)
```

---

# 🔥 SYSTEM MATURITY LEVEL (IMPORTANT)

After Phase 6, your system now has:

✅ Operations (Staff)
✅ Demand (Hospital)
✅ Supply (Donor)
✅ Governance (Medical Officer)

👉 This is **FULL ECOSYSTEM**

---

# ⚠️ CRITICAL INSIGHT

Without this phase:

❌ System looks like CRUD app
With this phase:

✅ System looks like **regulated healthcare platform**

---


