# Skill Chain – Time Credit Skill Exchange Platform

> **Tagline:** Teach One Hour. Earn One Credit. Learn Any Skill.

Skill Chain is a responsive, modern full-stack web application designed for university students and peer educators to democratically exchange educational time. Time is the currency: **1 Hour of Teaching = 1 Time Credit = 1 Hour of Learning**.

---

## 🎨 UI Design System
- **Colors:**
  - **Navy Blue:** `#070E1C`, `#0A172E`, `#132B53` (Commanding headers, dark admin theme)
  - **Teal:** `#0D9488`, `#14B8A6`, `#2DD4BF` (Primary buttons, credit badges, accents)
  - **Light Cyan:** `#CCFBF1`, `#E0F2FE`, `#F0FDFA` (Card backgrounds, highlights)
  - **White & Slate:** `#FFFFFF`, `#F8FAFC`, `#F1F5F9` (Clean card containers, typography)
- **Typography:** *Plus Jakarta Sans* & *Space Grotesk*
- **Aesthetic:** Modern, rounded cards, sleek micro-interactions, responsive sidebars, visual SVG charts, and classical verified certificates.

---

## 🚀 Key Architectural Features

### 1. Completely Separate Roles & Strict RBAC
- **Student Portal:**
  - Dedicated Student Login (`/login`) & Registration (`/register`)
  - Starts with **2 Free Starter Time Credits** immediately upon sign-up
  - Student Dashboard with live credit counters and teaching vs. learning hours
  - Explore Skills with real-time category filtering, search, and level filters
  - Add & Manage Skills with syllabus outlines and scheduling availability
  - Booking Modal with 1 Credit held in escrow
  - Direct Live Video Room link simulator
  - In-app Peer Messaging transcript
  - Time Credit Wallet with immutable chronological audit ledger
  - Cryptographically verifiable Certificates of Completion
  - Profile & Account Settings
- **Admin Portal:**
  - Separate Admin Login (`/admin/login`) with dark security theme
  - Protected admin routes with strict token role verification (students strictly denied)
  - Admin Dashboard with platform KPI counters and monthly velocity SVG charts
  - Manage Students roster with account suspension & manual credit adjustment modals
  - Manage Skills & Approve / Reject Submissions queue with custom feedback notes
  - Manage Bookings & Live Session escrow resolution
  - Manage Time Credits with system-wide liquidity and incentive grants
  - Reports & Analytics with CSV export of platform student ledgers
  - Feedback & Review Moderation queue
  - Platform Settings (starter credits, auto-approve toggle, support contact)

### 2. MongoDB Database Architecture
- Persistent collections:
  - `users` (credentials, role, time credits, ratings, teaching hours, learning hours)
  - `skills` (title, category, syllabus, prerequisites, tutor, credit cost, status)
  - `bookings` (learner, tutor, date, time slot, escrow state, meeting link, certificate ID)
  - `transactions` (audit ledger of welcome bonuses, earned teaching, spent learning, refunds, admin adjustments)
  - `messages` (peer chat transcript, unread flags)
  - `certificates` (verifiable credentials with unique certificate numbers e.g. `SKC-2026-XXXX`)
  - `reviews` (star ratings 1-5, testimonials, tutor average recomputations)
  - `platform_settings` (monetary rules, starter credits, auto-approve flags)

---

## 🔑 Demo Accounts (Pre-Seeded & Ready to Use)

| Role | Name | Email | Password | Starting Credits |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | Eleanor Vance | `admin@skillchain.org` | `admin123` | Platform Governance |
| **Student** | Alex Rivera (Web Dev) | `alex@skillchain.org` | `password123` | 4 Time Credits |
| **Student** | Priya Sharma (UI/UX) | `priya@skillchain.org` | `password123` | 3 Time Credits |
| **Student** | Marcus Chen (ML / AI) | `marcus@skillchain.org` | `password123` | 5 Time Credits |
| **Student** | Sophia Taylor (Spanish) | `sophia@skillchain.org` | `password123` | 2 Time Credits |
| **Student** | David Kim (Public Speaking)| `david@skillchain.org` | `password123` | 3 Time Credits |

*Tip: Both Student and Admin login pages feature **1-Click Quick Demo Buttons** for instant sign-in.*

---



### 1. Start the Django REST Backend
```bash
cd backend
python manage.py runserver 8000
```
Backend API will be running at `http://127.0.0.1:8000/api/`

### 2. Start the React Frontend
```bash
cd frontend
npm run dev
```
Frontend application will be running at `http://localhost:5173`

---

## 🧪 Automated Testing
To run the automated 12-point end-to-end test suite:
```bash
cd backend
python test_e2e.py
```
Outputs passing checks for:
- Role isolation (student blocked from admin, admin blocked from student)
- Starter credit allocation on registration
- 1:1 credit escrow booking and completion
- Certificate generation and lookup
- Admin skill approval and credit adjustments
