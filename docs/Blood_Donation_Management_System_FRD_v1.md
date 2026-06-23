# Functional Requirements Document (FRD)

**Project Name:** Blood Donation Management System (BDMS) / RaktSeva  
**Version:** 1.0  
**Date:** 23 June 2026  
**Document Type:** Functional Requirements Specification  
**Prepared by:** Grok AI (for Vastu Seth / Mayur Bodade)  
**Target Region:** India (with initial focus on Maharashtra)  
**Compliance Focus:** NBTC Guidelines, NABH Standards, Drugs & Cosmetics Act, e-RaktKosh integration readiness, DPDP Act

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [Functional Requirements](#3-functional-requirements)
4. [Non-Functional Requirements (Summary)](#4-non-functional-requirements-summary)
5. [Future Enhancements & Roadmap](#5-future-enhancements--roadmap)
6. [Appendices](#6-appendices)

---

## 1. Introduction

### 1.1 Purpose
This Functional Requirements Document (FRD) defines the complete set of functional capabilities required for a modern, compliant **Blood Donation Management System (BDMS)**. The system will digitize and streamline voluntary blood donation workflows for blood banks, hospitals, donors, and recipients while ensuring full traceability, safety, and regulatory compliance with Indian standards (National Blood Transfusion Council - NBTC, NABH, and Drugs & Cosmetics Act).

The goal is to reduce manual paperwork, minimize errors, improve blood availability visibility, increase donor retention through better engagement, and enable faster emergency response — ultimately saving more lives through efficient, transparent blood transfusion services.

### 1.2 Scope
**In Scope (MVP / v1.0):**
- End-to-end donor lifecycle management (registration → eligibility screening → donation → post-donation care & certificates)
- Blood collection recording, component preparation tracking, and real-time inventory management with expiry alerts
- Blood requisition, compatibility search, reservation, issuance, and traceability
- Blood donation camp/event creation, promotion, and post-camp reporting
- Multi-channel notifications (SMS primary, Email, WhatsApp, In-app)
- Role-based dashboards and regulatory/compliance reporting
- Public-facing blood availability search (single-instance or network)
- Audit logging and basic analytics

**Out of Scope (v1.0, planned for future phases):**
- Direct integration with laboratory analyzers or automated testing equipment (manual result entry or file upload supported)
- Full native mobile applications (responsive web + Progressive Web App first)
- Advanced AI/ML for demand forecasting or donor matching (basic rules engine only)
- Payment processing (all donations are voluntary and non-remunerated)
- Complete Hospital Information System (HIS) or LIS integration (API hooks provided)
- Blockchain-based immutable ledger (future consideration)

### 1.3 Definitions, Acronyms & Abbreviations
| Term                  | Definition |
|-----------------------|----------|
| **Donor**             | Voluntary individual who donates blood or components |
| **Recipient / Patient** | Person requiring blood transfusion |
| **Blood Unit**        | Physically collected blood or prepared component with unique traceable ID |
| **Component**         | Separated blood product (PRBC, FFP, RDP/Platelets, Cryoprecipitate, etc.) |
| **TTI**               | Transfusion Transmissible Infections (HIV, HBV, HCV, Syphilis, Malaria) |
| **e-RaktKosh**        | National Centralized Blood Bank Management Portal by Ministry of Health & Family Welfare (MoHFW), India |
| **NBTC**              | National Blood Transfusion Council |
| **NABH**              | National Accreditation Board for Hospitals & Healthcare Providers |
| **VNRBD**             | Voluntary Non-Remunerated Blood Donation |
| **RBAC**              | Role-Based Access Control |
| **DPDP Act**          | Digital Personal Data Protection Act, 2023 (India) |
| **ABDM**              | Ayushman Bharat Digital Mission |

### 1.4 References
- National Blood Transfusion Council (NBTC) – Standard Operating Procedures & Guidelines
- e-RaktKosh Portal (https://eraktkosh.mohfw.gov.in/)
- NABH Standards for Blood Banks / Blood Transfusion Services
- Drugs and Cosmetics Act, 1940 (as amended) & Rules thereunder
- WHO Guidelines on Blood Transfusion Services
- Hemovigilance Programme of India
- Indian Public Health Standards (IPHS) for District Hospitals – Blood Bank section

---

## 2. Overall Description

### 2.1 Product Perspective
The BDMS is envisioned as a **web-based SaaS platform** with a clean, mobile-responsive interface (desktop, tablet, and smartphone friendly). It can be deployed as:
- A standalone system for a single blood bank / hospital blood storage center, or
- A multi-tenant platform serving a network of blood banks, hospitals, and collection centers across a district/state.

It is designed to complement (and eventually push data to) the national **e-RaktKosh** portal for broader visibility while providing rich internal operational tools that e-RaktKosh does not fully cover (detailed donor management, camp workflows, component preparation, internal approvals, etc.).

### 2.2 Actors / User Roles
1. **Guest / Public User** — Browse public blood availability, learn about donation, start donor registration, view upcoming camps.
2. **Registered Donor** — Complete profile, book appointments, view personal donation history & certificates, manage notification preferences, update availability status.
3. **Hospital / Requester User** (or authorized hospital staff) — Submit blood requests, track request status, view issuance history.
4. **Blood Bank Staff / Technician** — Record donations & test results, manage inventory, process & issue blood units, manage day-to-day camp operations.
5. **Medical Officer / Blood Bank In-Charge** — Review complex deferrals, approve high-urgency or large-volume requests, oversee medical compliance, sign off on reports.
6. **Administrator / Super Admin** — Full system control: user & role management, master data configuration, audit review, reporting across all centers, system settings.
7. **Camp Organizer / Volunteer Lead** (optional role) — Create and promote camps, track registrations and actual turnout.

### 2.3 Assumptions & Dependencies
- All donations follow **Voluntary Non-Remunerated Blood Donation (VNRBD)** principles — no monetary incentive for donors.
- Final medical eligibility and test result interpretation always rests with qualified medical professionals; the system provides decision-support rules and flags.
- Blood grouping, TTI screening, and cross-matching are performed by licensed laboratories; the system records results and enforces quarantine logic.
- Users have reliable internet access (staff at blood bank centers assumed to have stable connectivity; donors may use mobile data).
- SMS gateway (e.g., MSG91, Kaleyra, or government-approved) and Email service are integrated for reliable delivery in India.
- Data privacy and consent management comply with the **Digital Personal Data Protection (DPDP) Act**.
- Initial target users are comfortable with basic digital interfaces; staff training will be required.

---

## 3. Functional Requirements

Requirements follow the numbering convention: **FR-<Module Code>-<Serial>**  
Priority: **High** (MVP must-have), **Medium** (strong v1.0 candidate), **Low** (nice-to-have or post-MVP).

### 3.1 User Management & Authentication (UM)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-UM-001** | High     | The system shall allow new users (Donor, Hospital staff, Staff, Admin) to self-register using mobile number + OTP or email + password/OTP verification. |
| **FR-UM-002** | High     | The system shall provide secure login with email/mobile + password, "Forgot Password" flow via OTP, session management, and configurable idle timeout (recommended 30–60 mins for staff roles). |
| **FR-UM-003** | High     | The system shall implement granular Role-Based Access Control (RBAC) so that each role sees only the data and actions relevant to their responsibilities (e.g., a Donor cannot see other donors' data or inventory). |
| **FR-UM-004** | High     | Admin/Medical Officer shall be able to approve, reject, activate, deactivate, or edit user accounts and roles. New donor registrations may be auto-approved or require verification for sensitive fields. |
| **FR-UM-005** | High     | The system shall capture and store mandatory profile fields for donors: Full Name, Date of Birth (age auto-calculated), Gender, Blood Group (if known), Complete Address with Pincode, Mobile, Emergency Contact. Optional: Photo, Last 4 digits of Aadhaar (consent-based), occupation. |
| **FR-UM-006** | Medium   | The system shall support profile editing by the user with audit logging of changes to critical fields (blood group, address, medical history). |

### 3.2 Donor Profile, Eligibility & Screening (DM)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-DM-001** | High     | The system shall maintain a complete donor profile including donation history, current deferral status (temporary or permanent with reason and end date), previous adverse reactions, and all consent records. |
| **FR-DM-002** | High     | The system shall implement a configurable eligibility rules engine aligned with latest NBTC guidelines. It must automatically calculate: <br>• Next eligible donation date based on last donation date and donation type (whole blood vs apheresis).<br>• Temporary deferral end dates for common reasons (tattoo, surgery, pregnancy, travel, etc.).<br>• Permanent deferral flags where applicable. |
| **FR-DM-003** | High     | The system shall present donors with a digital pre-donation health questionnaire (guided, mobile-friendly) covering medical history, risk behaviors, medications, and lifestyle. Responses shall be stored immutably and auto-flag any answers that require medical officer review. |
| **FR-DM-004** | High     | Donors shall be able to view their current eligibility status, next possible donation date, and any active deferrals with clear explanations and guidance on how to become eligible again. |
| **FR-DM-005** | Medium   | After every successful donation, the system shall automatically generate a downloadable/printable **e-Donation Certificate** (with QR code for verification, unique certificate ID, donor details, blood group, date, blood bank name, and medical officer signature placeholder). The format should be suitable for employer/college submission. |
| **FR-DM-006** | Medium   | Donors shall be able to update their "availability status" (Available for routine / Available for emergency only / Temporarily unavailable / Do not contact) and preferred donation locations. |

### 3.3 Donation Scheduling, Collection & Recording (DC)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-DC-001** | High     | Donors shall be able to browse available slots and book appointments at blood bank centers or specific camps (calendar view showing capacity, booked vs available). Walk-in donations must also be supported with quick registration flow. |
| **FR-DC-002** | High     | On the day of donation, staff shall complete a digital check-in that includes re-confirmation of identity, vital signs recording (if captured), and review of the latest questionnaire responses before proceeding to phlebotomy. |
| **FR-DC-003** | High     | Staff shall record every donation with the following minimum data: Unique Donation/Unit ID (system-generated or barcode/QR), Donor ID linkage, Date/Time of collection, Blood Group (ABO + Rh) with confirmation method, Volume collected, Phlebotomist name/ID, Any immediate adverse reaction (with severity and action taken). |
| **FR-DC-004** | High     | The system shall allow entry of laboratory test results for each unit: ABO/Rh re-confirmation, TTI screening results (HIV, HBV, HCV, Syphilis, Malaria) with kit/lot information where relevant, and any other tests performed. Positive or discrepant results must automatically move the unit to **Quarantined** status and generate alerts to Medical Officer. |
| **FR-DC-005** | Medium   | For component preparation, the system shall allow recording of separation details (e.g., from one Whole Blood unit → PRBC + FFP) with yields/volumes and automatic creation/update of child component inventory records. |
| **FR-DC-006** | High     | Every donation record must be linked to the original donor and remain immutable (edits only via correction workflow with reason and approver). |

### 3.4 Blood Inventory & Component Management (IM)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-IM-001** | High     | The system shall maintain a real-time, filterable inventory view showing all blood units/components with current status: **Quarantined / Under Testing / Available / Reserved / Issued / Expired / Discarded**. |
| **FR-IM-002** | High     | Inventory must be viewable and filterable by: Blood Group, Component Type, Location/Center/Storage, Expiry Date range, Current Status, and free-text search on Unit ID or Donor ID. |
| **FR-IM-003** | High     | The system shall automatically compute and display expiry dates based on component type and collection date using configurable shelf-life rules (e.g., PRBC 35 days, RDP 5 days, FFP 365 days when frozen). |
| **FR-IM-004** | High     | Configurable low-stock and near-expiry alerts (e.g., units expiring in 7 days, 3 days, or stock below minimum threshold for a blood group/component) shall be sent to designated staff roles via in-app notification + SMS/Email. |
| **FR-IM-005** | High     | Full end-to-end traceability must be maintained: every unit record shows complete history — original donor, all test results, component preparation steps, reservations, issuances, and final disposition (transfused / discarded with reason). |
| **FR-IM-006** | Medium   | The system shall support inter-center transfer of blood units (with approval workflow) and update inventory/location automatically while preserving full traceability. |

### 3.5 Blood Request, Search, Reservation & Issuance (RI)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-RI-001** | High     | Authorized Hospital/Requester users shall be able to submit a structured Blood Requisition including: Patient details (name, age, gender, hospital ID if available), Clinical indication/ward, Required blood group(s) & component(s), Quantity, Urgency (Routine / Urgent / Emergency), Required date & time, Requesting physician details, and any special requirements. |
| **FR-RI-002** | High     | The system shall provide a powerful search for available compatible blood units, applying standard ABO/Rh compatibility rules (with emergency override options clearly marked). Results shall show unit details, expiry, location, and current status. |
| **FR-RI-003** | High     | For **Emergency** requests, the system shall allow one-click or minimal-step reservation of matching units and immediately notify relevant blood bank staff. It should also surface registered eligible donors in the vicinity (with their consent) as a backup option. |
| **FR-RI-004** | High     | Issuance workflow: After recording satisfactory cross-match results (or electronic cross-match where policy allows), authorized staff can issue unit(s). The system must generate a printable/digital **Blood Issue Voucher / Transfusion Form** containing all traceability information, storage/handling instructions, and expiry. Inventory status updates to "Issued" automatically. |
| **FR-RI-005** | High     | The system shall allow recording of transfusion outcome or unit return (if not used) with reason. Any adverse transfusion reaction must be recordable with severity and follow-up actions (supporting Hemovigilance reporting). |
| **FR-RI-006** | Medium   | Public users and hospitals shall be able to search current blood availability (similar to e-RaktKosh experience) using filters such as City/District, Blood Group, Component. For a single blood bank deployment, this shows local stock + prominent "Contact Blood Bank" or "Request Blood" call-to-action. |

### 3.6 Blood Donation Camp & Event Management (CM)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-CM-001** | High     | Authorized users (Admin, Camp Organizer) shall be able to create, edit, duplicate, and publish blood donation camps with rich details: Camp name/theme, Date & Time window, Full venue address + map coordinates, Target number of donors/units, Organizing partner(s), On-site facilities (refreshments, token, medical team), Special instructions, and promotional banner/image. |
| **FR-CM-002** | Medium   | Donors shall be able to discover upcoming camps (public list + personalized recommendations based on location/blood group) and pre-register for a specific camp (with optional slot booking if capacity is managed). |
| **FR-CM-003** | High     | On camp day, staff shall have tools for quick donor check-in (search by name/mobile or scan QR from pre-registration), record walk-ins, and capture actual donations against the camp record. |
| **FR-CM-004** | Medium   | Post-camp reporting: The system shall allow generation of a camp summary report showing target vs actual collections, new vs repeat donors, adverse events, and feedback. This report can be used for internal review and submission to NBTC/e-RaktKosh where required. |

### 3.7 Notifications, Alerts & Communication (NC)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-NC-001** | High     | The system shall support multi-channel notifications with user preference control: <br>• SMS (primary for India – critical alerts) <br>• Email <br>• WhatsApp Business API (templated messages) <br>• In-app / Push notifications |
| **FR-NC-002** | High     | Automated triggers shall include (but not be limited to):<br>• Appointment confirmation & 24-hour reminder<br>• "You are now eligible to donate again" message with booking link<br>• New blood request alert to blood bank staff<br>• Low stock / near-expiry alerts<br>• Camp invitation or last-chance reminders<br>• Thank you + impact message after successful donation<br>• Emergency appeal for specific blood group (opt-in only) |
| **FR-NC-003** | High     | Donors must be able to granularly control which categories of notifications they receive (e.g., only emergency calls, all routine communications, none). |
| **FR-NC-004** | Medium   | Support for bilingual (English + Hindi) and, where configured, Marathi message templates to improve engagement in Maharashtra and other regions. |

### 3.8 Reporting, Dashboards & Analytics (RP)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-RP-001** | High     | Role-specific live dashboards:<br>• **Donor Dashboard**: Personal donation count, lives impacted estimate, next eligibility date, badges/achievements, upcoming camps, quick book button.<br>• **Staff Dashboard**: Today's appointments, pending lab results, expiring units, open requests queue, quick stock overview by group.<br>• **Medical Officer Dashboard**: Deferral queue for review, high-urgency requests, compliance indicators, adverse event summary.<br>• **Admin Dashboard**: Organization-wide KPIs, donation trends, stock health, user growth, camp performance, pending approvals. |
| **FR-RP-002** | High     | Pre-built, filterable, exportable reports (PDF + Excel/CSV):<br>• Donor Master & Activity Report<br>• Current Stock & Movement Report<br>• Donation vs Transfusion / Utilization Report<br>• Camp Performance Report<br>• Deferral & Adverse Event Report (Hemovigilance input)<br>• Monthly/Quarterly/Annual Compliance Summary for NBTC/NABH |
| **FR-RP-003** | High     | Comprehensive, searchable, exportable **Audit Log** capturing every significant action (who, what, when, old vs new values for edits) for regulatory inspections and internal governance. Critical actions (issuance, test result entry, user role changes) must be non-repudiable. |
| **FR-RP-004** | Medium   | Basic visual analytics on dashboards (bar/line/pie charts) showing trends in donations, stock levels over time, most requested vs most donated groups, donor retention rates, etc. |

### 3.9 Administration, Configuration & Master Data (SA)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-SA-001** | High     | Admin shall be able to manage all master data through a clean interface: Blood Groups, Component Types with shelf lives, Deferral Reason Codes with standard durations (fully configurable to accommodate future NBTC updates), Hospital/Requester master list, Staff duty assignments (basic). |
| **FR-SA-002** | High     | The system shall provide a business rules configuration area where key parameters (eligibility intervals, stock thresholds, notification timing, approval limits for emergency requests) can be adjusted by Admin/Medical Officer without code changes. |
| **FR-SA-003** | High     | Bulk data operations: Import donors and historical donations via CSV/Excel (with validation and duplicate detection), Export any report or filtered list. |
| **FR-SA-004** | Medium   | Support for multi-center / multi-tenant architecture so that one platform instance can serve multiple blood banks or collection centers with proper data isolation and consolidated reporting where needed. |
| **FR-SA-005** | Medium   | UI shall be available in English (primary) with Hindi (and optionally Marathi) language support for key screens and all donor-facing communications. |

### 3.10 Integration & API Requirements (IN)

| ID            | Priority | Requirement Description |
|---------------|----------|-------------------------|
| **FR-IN-001** | Medium   | The system shall expose well-documented REST APIs (or GraphQL) for future integrations, including endpoints for stock availability, donor search (anonymized), request submission, and issuance confirmation. |
| **FR-IN-002** | High     | Ready integration hooks / data mapping for **e-RaktKosh** (push current stock levels and camp data; pull national availability or rare donor queries where API access is granted). |
| **FR-IN-003** | High     | Integration with reliable Indian SMS/Email/WhatsApp gateway providers with template management, delivery status tracking, and fallback logic. |
| **FR-IN-004** | Low      | Future-ready support for barcode/QR generation on unit labels and donor check-in cards, plus camera-based scanning on mobile devices. |
| **FR-IN-005** | Low      | Optional ABDM / Health Facility Registry / Health ID linkage for patient and donor verification (consent-driven). |

---

## 4. Non-Functional Requirements (Summary)

Although this is primarily a **Functional** Requirements Document, the following non-functional aspects are critical for success and regulatory acceptance:

- **Security & Privacy**: End-to-end encryption (data in transit & at rest), strong consent management, minimal data collection principle, regular vulnerability assessments. Full compliance with DPDP Act. Role-based data visibility with anonymization where appropriate.
- **Data Integrity & Traceability**: No hard deletion of donation, test, or issuance records. Complete immutable audit trail. Every blood unit has a verifiable chain of custody from donor to final disposition.
- **Performance**: Key pages (dashboard, inventory search, request submission) must load in under 3 seconds under expected load. Support minimum 100–200 concurrent users in initial deployment.
- **Availability & Reliability**: Target 99.5% uptime. Graceful handling of SMS gateway failures (queue + retry + fallback to email/in-app).
- **Usability & Accessibility**: Clean, intuitive interface suitable for both tech-savvy donors and field staff. Mobile-first responsive design. WCAG AA compliance targeted for public-facing screens.
- **Compliance & Auditability**: System designed from day one to generate the reports and logs required during NBTC/NABH/CDSCO inspections.
- **Scalability**: Architecture should allow horizontal scaling and multi-tenant expansion without major rework.

---

## 5. Future Enhancements & Roadmap (Post v1.0)

- Native Android & iOS apps with offline support for camp mode.
- AI-assisted donor retention scoring and personalized engagement nudges.
- Predictive analytics for blood demand forecasting at city/district level.
- Full integration with national Rare Blood Donor Registry via e-RaktKosh.
- Advanced hemovigilance module with automated adverse event workflows.
- Gamification elements for regular donors (badges, leaderboards, impact certificates, donor appreciation events).
- Tele-counseling / post-donation health follow-up integration.
- Public awareness microsite with impact stories, live stock counters, and easy donor onboarding.

---

## 6. Appendices (Recommended for Implementation Phase)

### A. Sample Pre-Donation Questionnaire Topics (NBTC-aligned)
- Personal identification & consent
- General health questions (fever, weight loss, night sweats, etc.)
- Specific risk questions (tattoo/piercing in last 6–12 months, major/minor surgery, dental extraction, pregnancy/lactation, recent travel to endemic areas, high-risk sexual behavior, IV drug use, blood transfusion history, etc.)
- Medication & vaccination history
- Consent for testing, data storage, and future contact

### B. Standard Blood Group Compatibility (Quick Reference)
| Donor → Recipient | O- | O+ | A- | A+ | B- | B+ | AB- | AB+ |
|-------------------|----|----|----|----|----|----|-----|-----|
| **O-**            | ✓  | ✓  | ✓  | ✓  | ✓  | ✓  | ✓   | ✓   |
| **O+**            |    | ✓  |    | ✓  |    | ✓  |     | ✓   |
| **A-**            |    |    | ✓  | ✓  |    |    | ✓   | ✓   |
| **A+**            |    |    |    | ✓  |    |    |     | ✓   |
| **B-**            |    |    |    |    | ✓  | ✓  | ✓   | ✓   |
| **B+**            |    |    |    |    |    | ✓  |     | ✓   |
| **AB-**           |    |    |    |    |    |    | ✓   | ✓   |
| **AB+**           |    |    |    |    |    |    |     | ✓   |

*(Note: This is a simplified RBC compatibility table. Plasma and platelet compatibility differ. System must implement full clinical rules.)*

### C. Key Entities (High-Level Data Model)
- **User** (base authentication + role)
- **DonorProfile** (extended medical & demographic data, linked to User)
- **Donation** (one record per collection event)
- **BloodUnit** / **ComponentUnit** (inventory items with status & traceability)
- **BloodRequest** + **RequestItem**
- **Issuance** / **TransfusionRecord**
- **Camp** + **CampRegistration**
- **NotificationLog**
- **AuditLog**
- **MasterData** (BloodGroup, ComponentType, DeferralReason, etc.)

### D. Suggested Phased Implementation Approach
1. **Phase 1 (Core MVP)**: Donor registration + eligibility, basic donation recording, inventory, simple request/issuance, notifications, basic reports.
2. **Phase 2**: Camp management, advanced search & public portal, component preparation, stronger audit/compliance features.
3. **Phase 3**: e-RaktKosh integration, hospital requester portal polish, analytics dashboard, mobile PWA.
4. **Phase 4**: Multi-tenant SaaS offering, advanced integrations, AI features.

---

**Document End**

*This FRD is ready to be used as the foundation for creating User Stories, PRDs, wireframes, database schema design, and development sprints. It is intentionally detailed yet practical for a full-stack developer or small team building a production-grade system in the Indian healthcare context.*

*You can copy this entire content into a `Blood_Donation_FRD.md` file in your project repository. Let me know if you want me to expand any section, add wireframe descriptions, create a matching database schema (Laravel migration style), generate sample UI JSON for forms, or help with the next step (e.g., high-level architecture or 1-3-5 execution plan for this project).*