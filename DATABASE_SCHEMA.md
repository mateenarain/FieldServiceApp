# Database Schema

The app currently persists data on-device via `AsyncStorage`, organized as five JSON collections (see `src/storage/database.ts`). Each collection maps 1:1 to a table if migrated to a relational database (e.g. PostgreSQL/MySQL) or a collection if migrated to a document database (e.g. Firebase/MongoDB).

## users
| Field | Type | Notes |
|---|---|---|
| id | string (UUID) | Primary key |
| fullName | string | |
| email | string | Unique, used for login |
| contactNumber | string | |
| role | enum('technician','admin') | |
| passwordHash | string | Demo-grade hash; replace with bcrypt/argon2 server-side in production |
| createdAt | ISO datetime | |

## service_requests
| Field | Type | Notes |
|---|---|---|
| id | string | Primary key, human-readable (e.g. `REQ-1001`) |
| customerId | string (FK → customers.id) | |
| customerName | string | Denormalized for fast list rendering |
| serviceType | enum | Internet & Connectivity / Appliance Repair / Maintenance / Installation / Technical Support / Other |
| issueDescription | string | |
| status | enum | pending / assigned / accepted / rejected / in_progress / completed |
| assignedTechnicianId | string (FK → users.id), nullable | |
| assignedTechnicianName | string, nullable | Denormalized |
| serviceDate | ISO date | |
| serviceLocation | string | |
| notes | ServiceNote[] | Embedded sub-objects: id, text, authorId, authorName, createdAt |
| createdAt / updatedAt | ISO datetime | |

## service_reports
| Field | Type | Notes |
|---|---|---|
| id | string | Primary key, e.g. `RPT-2001` |
| serviceRequestId | string (FK → service_requests.id) | One-to-one with the request it closes out |
| findings | string | |
| actionsTaken | string | |
| completionNotes | string | |
| timestamp | ISO datetime | |

## customers
| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| name | string | |
| contactNumber | string | |
| email | string | |
| serviceLocation | string | |

## notifications
| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| type | enum('new_job','status_update','reminder') | |
| title | string | |
| message | string | |
| relatedRequestId | string, nullable (FK → service_requests.id) | |
| read | boolean | |
| createdAt | ISO datetime | |
| recipientId | string (FK → users.id) | |

## Relationships

```
users (1) ───< (N) service_requests   [via assignedTechnicianId]
customers (1) ──< (N) service_requests [via customerId]
service_requests (1) ──< (N) service_reports [via serviceRequestId]
users (1) ───< (N) notifications       [via recipientId]
service_requests (1) ──< (N) notifications [via relatedRequestId]
```

## Migrating to a real backend

If you swap AsyncStorage for Firebase/Postgres/MySQL/Mongo later, this schema maps directly:
- Each `*DB` object in `src/storage/database.ts` (`UsersDB`, `RequestsDB`, `ReportsDB`, `CustomersDB`, `NotificationsDB`) becomes a thin client wrapper around Firestore collections / SQL tables / REST endpoints.
- No screen code needs to change, since screens only call these `*DB` functions.
