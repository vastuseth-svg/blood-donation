# 🧩 PHASE 7 — ADMIN SYSTEM

## Vertical Slice Prompts (VS-25 → VS-28)

---

# 🧱 VS-25: Admin Dashboard (Global KPIs)

### 🎯 Prompt

Build a production-ready vertical slice for **Admin Dashboard (Global System Overview)**.

---

## 1. User Story

Admin logs in and sees complete system health: donors, inventory, requests, alerts.

---

## 2. Frontend

### Dashboard Sections

#### 📊 Global KPIs

* Total Donors
* Total Units Collected
* Active Requests
* Fulfilled Requests

#### 🩸 Inventory Overview

* Units per blood group
* Critical shortages

#### ⚠️ Alerts

* Low stock
* Emergency requests
* Failed tests

#### 📈 Trends (mock charts)

* Donations over time
* Requests over time

---

## 3. UI States

* Loading dashboard
* No alerts
* Critical alert highlight

---

## 4. Backend (Mock)

```ts
adminDashboard = {
  stats,
  inventorySummary,
  alerts,
  trends
}
```

---

## 5. API

```ts
GET /api/admin/dashboard
```

---

## 6. Logic

* Aggregate:

  * donors
  * inventory
  * requests
* Detect critical states

---

## 7. DB Schema

```sql
donors(id)
requests(id, status)
inventory(id, units)
alerts(id, type)
```

---

## 8. Edge Cases

* No data
* Data mismatch
* High alert load

---

---

# 👥 VS-26: User Management + Role Control

### 🎯 Prompt

Build a vertical slice for **User Management System with Role Control**.

---

## 1. User Story

Admin manages users (donors, hospitals, staff) and assigns roles.

---

## 2. Frontend

### User Table

* Name
* Role
* Status (Active / Suspended)

### Actions

* Change role
* Activate / Deactivate
* View details

---

## 3. UI States

* No users
* Loading table
* Action success

---

## 4. Backend (Mock)

```ts
users = [
 { id, name, role, status }
]
```

---

## 5. API

```ts
GET /api/admin/users
PUT /api/admin/users/:id
```

---

## 6. Logic

* Role update
* Status toggle
* Reflect in auth system

---

## 7. DB Schema

```sql
users(id, name, role, status)
```

---

## 8. Edge Cases

* Invalid role
* Self-deactivation
* Unauthorized changes

---

---

# ⚙️ VS-27: Master Data Configuration

### 🎯 Prompt

Build a vertical slice for **System Configuration / Master Data Management**.

---

## 1. User Story

Admin configures system rules and master data.

---

## 2. Frontend

### Config Sections

#### Blood Groups

* Add / Edit groups

#### Components

* RBC, Plasma, Platelets

#### Eligibility Rules

* Min age
* Donation gap

---

## 3. UI States

* Empty config
* Save success
* Validation errors

---

## 4. Backend (Mock)

```ts
config = {
  bloodGroups,
  components,
  rules
}
```

---

## 5. API

```ts
GET /api/admin/config
PUT /api/admin/config
```

---

## 6. Logic

* Update rules
* Affect eligibility calculation

---

## 7. DB Schema

```sql
config(id, key, value)
```

---

## 8. Edge Cases

* Invalid config
* Missing values
* Conflict rules

---

---

# 📜 VS-28: Audit Logs Viewer

### 🎯 Prompt

Build a vertical slice for **Audit Logs System (System Activity Tracking)**.

---

## 1. User Story

Admin views all system activities for transparency and debugging.

---

## 2. Frontend

### Logs Table

* Timestamp
* User
* Action
* Entity (donation, request, etc.)

### Filters

* By role
* By action
* By date

---

## 3. UI States

* No logs
* Loading logs
* Filter results empty

---

## 4. Backend (Mock)

```ts
logs = [
 { id, user, action, entity, timestamp }
]
```

---

## 5. API

```ts
GET /api/admin/logs
```

---

## 6. Logic

* Log:

  * login
  * request creation
  * approvals
* Filter logs

---

## 7. DB Schema

```sql
logs(id, user_id, action, entity, created_at)
```

---

## 8. Edge Cases

* Huge logs dataset
* Missing logs
* Invalid filters

---

---

# 🧠 HOW PHASE 7 CONNECTS

```text
All Roles Activity
   ↓
Admin Dashboard (VS-25)
   ↓
User Management (VS-26)
   ↓
System Config (VS-27)
   ↓
Audit Logs (VS-28)
```

---

# 🔥 FINAL SYSTEM STATE AFTER PHASE 7

You now have:

✅ Donor Flow (Phase 3)
✅ Hospital Flow (Phase 4)
✅ Staff Operations (Phase 5)
✅ Medical Governance (Phase 6)
✅ Admin Control (Phase 7)

👉 This is **FULL SaaS PLATFORM**

---

# ⚠️ CRITICAL INSIGHT

Without Admin:

❌ Looks like feature collection
With Admin:

✅ Looks like **deployable product**

---



