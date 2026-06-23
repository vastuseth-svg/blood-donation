
# 🧑‍🩸 PHASE 3 — DONOR EXPERIENCE

## Vertical Slice Prompts (VS-08 → VS-11)

These slices must feel:

* Personal
* Data-driven
* Trustworthy (healthcare UX)

---

# 🧱 VS-08: Donor Dashboard

### 🎯 Prompt

Build a production-ready vertical slice for **Donor Dashboard**.

---

## 1. User Story

Logged-in donor sees overview of eligibility, next donation, history, and quick actions.

---

## 2. Frontend

### Dashboard Layout

Sections:

#### 🩸 Eligibility Card

* Status: Eligible / Not Eligible
* Next eligible date
* Reason (if not eligible)

#### 📅 Next Donation

* Upcoming appointment OR
* CTA: “Book Donation”

#### 📊 Stats

* Total Donations
* Lives Impacted (mock)
* Last Donation Date

#### ⚡ Quick Actions

* Book Appointment
* View History
* Find Camps

---

## 3. UI States

* Loading skeleton dashboard
* Empty (new donor)
* Alert banner (low eligibility / deferral)

---

## 4. Backend (Mock)

```ts
donor = {
  id,
  name,
  bloodGroup,
  lastDonationDate,
  eligibilityStatus,
  nextEligibleDate,
  totalDonations
}
```

---

## 5. API

```ts
GET /api/donor/dashboard
RES: { donor, stats }
```

---

## 6. Logic

* Eligibility rule (mock):

  * 90 days gap between donations
* Calculate next eligible date

---

## 7. DB Schema

```sql
donors(id, name, blood_group, last_donation_date)
donations(id, donor_id, date)
```

---

## 8. Edge Cases

* First-time donor
* Recently donated (blocked)
* Missing data

---

---

# 🧾 VS-09: Donor Profile + Eligibility Status

### 🎯 Prompt

Build a vertical slice for **Donor Profile Management + Eligibility Tracking**.

---

## 1. User Story

Donor views and updates profile and sees medical eligibility status.

---

## 2. Frontend

### Profile Page

#### Personal Info

* Name
* Age
* Gender
* Blood Group

#### Contact Info

* Phone
* City

#### Health Section

* Last donation
* Eligibility status
* Deferral reason (if any)

#### CTA

* “Update Profile”

---

## 3. UI States

* Edit mode
* Validation errors
* Success toast

---

## 4. Backend (Mock)

```ts
profile = {
  id,
  name,
  age,
  bloodGroup,
  eligibilityStatus,
  deferralReason
}
```

---

## 5. API

```ts
GET /api/donor/profile
PUT /api/donor/profile
```

---

## 6. Logic

* Update profile in mock store
* Recalculate eligibility on update

---

## 7. DB Schema

```sql
donors(id, name, age, blood_group, eligibility_status)
```

---

## 8. Edge Cases

* Invalid age
* Missing required fields
* Health disqualification

---

---

# 📅 VS-10: Donation Booking (Appointment / Camp)

### 🎯 Prompt

Build a vertical slice for **Donation Booking System (Camp + Appointment)**.

---

## 1. User Story

Donor books a donation slot via camp or direct appointment.

---

## 2. Frontend

### Booking Flow

#### Step 1: Select Type

* Camp
* Direct Appointment

#### Step 2: Choose Slot

* Date picker
* Available slots

#### Step 3: Confirm

* Summary
* CTA: “Confirm Booking”

---

## 3. UI States

* Loading slots
* Fully booked state
* Success confirmation

---

## 4. Backend (Mock)

```ts
slots = [
 { id, date, capacity, booked }
]
```

---

## 5. API

```ts
GET /api/slots
POST /api/book-donation
```

---

## 6. Logic

* Prevent booking if:

  * Not eligible
  * Slot full
* Reduce capacity on booking

---

## 7. DB Schema

```sql
appointments(id, donor_id, date, type, status)
```

---

## 8. Edge Cases

* Double booking
* Last slot race condition (simulate)
* Invalid date

---

---

# 📜 VS-11: Donation History + Certificate

### 🎯 Prompt

Build a vertical slice for **Donation History + Certificate View**.

---

## 1. User Story

Donor views past donations and downloads certificate.

---

## 2. Frontend

### History Table

* Date
* Location
* Units donated
* Status

### Certificate

* “Download Certificate” button
* Modal preview (mock PDF)

---

## 3. UI States

* Empty: “No donations yet”
* Loading table
* Error fallback

---

## 4. Backend (Mock)

```ts
history = [
 { id, date, location, units }
]
```

---

## 5. API

```ts
GET /api/donor/history
GET /api/donor/certificate/:id
```

---

## 6. Logic

* Generate fake certificate data
* Simulate PDF download

---

## 7. DB Schema

```sql
donations(id, donor_id, date, location, units)
certificates(id, donation_id, file_url)
```

---

## 8. Edge Cases

* No history
* Missing certificate
* Corrupt data

---

---

# 🧠 HOW PHASE 3 CONNECTS

```text
Login (VS-06)
   ↓
Donor Dashboard (VS-08)
   ↓
Profile (VS-09)
   ↓
Booking (VS-10)
   ↓
History (VS-11)
```

---

# 🔥 CRITICAL INSIGHT

👉 This phase must feel **personal + alive**

If you just show empty dashboards:
❌ Client thinks system is incomplete

Instead:
✅ Pre-fill mock donor journey:

* 2 past donations
* 1 upcoming booking
* realistic eligibility status

---
