# Field Service Manager

A mobile application for field technicians to manage assigned service requests, update job progress, communicate status updates, and maintain service records — built for the **Teyzix Core Internship – Task MAD-2 (Field Service Management Mobile Application)**.

---

## 1. Overview

Field Service Manager replaces the call-and-spreadsheet workflow used by many service-based businesses (ISPs, maintenance companies, appliance repair services, technical support teams) with a single mobile app where technicians can:

- Log in / register securely
- See a daily dashboard of assigned, pending, and completed jobs
- Accept, reject, start, and complete service requests
- Add service notes while a job is in progress
- File a structured service report when a job is finished
- Look up customer details and their service history
- Receive in-app notifications for new jobs, status changes, and reminders

## 2. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | **React Native + Expo SDK 54 (TypeScript)** | Single codebase for Android & iOS, fast to build and test, large ecosystem. SDK 54 was pinned deliberately so the project opens directly in the current App Store / Play Store version of **Expo Go** without needing a custom dev build |
| Navigation | **React Navigation** (Native Stack + Bottom Tabs) | Industry-standard navigation, supports nested stacks cleanly |
| Local Data Store | **AsyncStorage** (on-device, persistent) | Works fully offline with zero setup — no API keys needed to run/evaluate the app. Wrapped behind a small data-access layer (`src/storage/database.ts`) so it can be swapped for Firebase/REST/Postgres later without touching screen code |
| Icons | `@expo/vector-icons` (Ionicons) | Consistent, free icon set |
| State | React Context (`AuthContext`) | Lightweight session/auth state without extra dependencies |

> The task brief allows any framework/backend of choice. This stack was chosen to deliver a complete, runnable, offline-capable app without requiring the evaluator to configure any backend credentials.

## 3. Project Structure

```
FieldServiceApp/
├── App.tsx                      # App entry — providers + navigation
├── app.json                     # Expo app configuration
├── src/
│   ├── types/index.ts           # All TypeScript domain models & nav types
│   ├── theme/index.ts           # Colors, spacing, typography tokens
│   ├── storage/database.ts      # AsyncStorage data layer + demo data seeding
│   ├── context/AuthContext.tsx  # Auth/session provider (login, register, logout)
│   ├── utils/date.ts            # Date formatting helpers
│   ├── utils/notify.ts          # Notification creation helpers
│   ├── components/
│   │   ├── UI.tsx               # Button, Input, Card, StatusBadge, EmptyState…
│   │   └── JobCard.tsx          # Reusable job summary card
│   ├── navigation/
│   │   ├── RootNavigator.tsx    # Auth flow vs main app stack
│   │   └── MainTabs.tsx         # Bottom tab bar (5 tabs)
│   └── screens/
│       ├── auth/                # Login, Register
│       ├── dashboard/           # Dashboard (stats + recent jobs)
│       ├── jobs/                # Jobs list (filterable) + Job Detail
│       ├── reports/             # Create Service Report
│       ├── customers/           # Customers list + Customer Detail
│       ├── notifications/       # Notifications feed
│       └── profile/             # Profile + logout
```

## 4. Feature Checklist (mapped to task brief)

**Authentication**
- [x] Registration & login (email + password)
- [x] Form validation (empty fields, email format, password length, password match)
- [x] Session persisted on-device — stays logged in across app restarts
- [x] Logout

**Dashboard**
- [x] Assigned / pending / completed job counts
- [x] Today's scheduled visits
- [x] Daily activity overview summary
- [x] Recent jobs list with quick navigation

**Job Management**
- [x] View all service requests assigned to the logged-in technician
- [x] Filter by status (pending, assigned, accepted, in progress, completed)
- [x] Accept / reject a job
- [x] Start a job (in progress)
- [x] Mark a job completed (via the Service Report flow)
- [x] Add service notes to a job, with author & timestamp

**Service Report Module**
- [x] Create a report (Findings, Actions Taken, Completion Remarks)
- [x] Field validation before submission
- [x] Report linked to its Service Request via `serviceRequestId`
- [x] Submitting a report auto-marks the job "Completed"

**Customer Information**
- [x] Customer list with search
- [x] Customer detail: phone (tap to call), email (tap to email), service location
- [x] Full service request history per customer

**Notifications**
- [x] New job notifications
- [x] Status update notifications (accept/reject/start/complete)
- [x] Reminder notifications
- [x] Unread badge on the tab bar, mark-as-read, mark-all-as-read

**General**
- [x] Responsive layout (FlatList/ScrollView based, works on any screen size)
- [x] Form validation across all inputs
- [x] Works fully offline (AsyncStorage-backed, no network calls)
- [x] Empty/error states for every list screen
- [x] Clean 5-tab navigation + stack screens for drill-down detail views

## 5. Data Model

See [`DATABASE_SCHEMA.md`](./DATABASE_SCHEMA.md) for full field-level detail. Summary:

- **User** — fullName, email, contactNumber, role, passwordHash, createdAt
- **ServiceRequest** — id, customerId/Name, serviceType, issueDescription, status, assignedTechnicianId/Name, serviceDate, serviceLocation, notes[]
- **ServiceReport** — id, serviceRequestId, findings, actionsTaken, completionNotes, timestamp
- **Customer** — id, name, contactNumber, email, serviceLocation
- **AppNotification** — id, type, title, message, relatedRequestId, read, createdAt, recipientId

## 6. Getting Started

### Prerequisites
- Node.js 18+
- npm
- [Expo Go](https://expo.dev/go) app on your Android/iOS phone (easiest way to run it), **or** Android Studio / Xcode for an emulator

### Install & Run
```bash
cd FieldServiceApp
npm install
npx expo start
```
Then either:
- Scan the QR code with the **Expo Go** app on your phone, or
- Press `a` for an Android emulator, or `i` for an iOS simulator (macOS only)

### Demo Login
The app seeds itself with demo data on first launch. Use:
```
Email:    ahmad.tech@fieldservice.com
Password: password123
```
or tap **Register** to create your own technician account.

### Building an installable package (APK/IPA)
This project uses **EAS Build** (Expo's cloud build service):
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android   # produces an installable .apk/.aab
eas build --platform ios       # requires an Apple Developer account
```
Alternatively, for a quick local APK without EAS:
```bash
npx expo prebuild
cd android && ./gradlew assembleDebug
```

## 7. Architecture Notes

- **Data layer isolation**: every screen talks to `UsersDB`, `RequestsDB`, `ReportsDB`, `CustomersDB`, `NotificationsDB` — never to AsyncStorage directly. Swapping to a real backend (Firebase/Node/Django) later means rewriting only `src/storage/database.ts`.
- **Auth flow**: `RootNavigator` renders the Login/Register stack when there's no session, and the main app (tabs + detail stacks) once a user is logged in — a standard, minimal auth-gated navigation pattern.
- **Status lifecycle**: `pending → assigned → accepted/rejected → in_progress → completed`, enforced in the UI (only valid next actions are shown per status).
- **Reusable UI kit** (`components/UI.tsx`) keeps every screen visually consistent (one Button, one Input, one Card, one StatusBadge implementation).

## 8. Bonus Features Implemented

- Pull-to-refresh on the dashboard
- Unread-notification badge on the tab bar
- Tap-to-call / tap-to-email on customer contact info
- Search on the customer list

## 9. Possible Future Enhancements

- GPS location tracking for technician check-in/out
- Image upload for service evidence
- QR-code job verification
- Dark mode
- Push notifications (Expo Notifications)
- Real backend sync (Firebase/Node) with offline queue

## 10. Deliverables Checklist

- [x] Complete source code (this repository)
- [ ] GitHub repository — push this folder to GitHub
- [x] README documentation (this file)
- [ ] APK / IPA — build via `eas build` (see §6)
- [ ] Screenshots / demo video — record after running `npx expo start`
- [x] Database schema — see `DATABASE_SCHEMA.md`
- [ ] Deployment link — not applicable (native mobile app)
