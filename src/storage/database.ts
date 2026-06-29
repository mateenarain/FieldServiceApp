import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import {
  User,
  ServiceRequest,
  ServiceReport,
  Customer,
  AppNotification,
} from '../types';

// ===========================================================
// Local "database" built on AsyncStorage.
//
// Why this approach:
// The brief allows any backend/database of choice. For an
// internship-scale demo that must run instantly without API
// keys, AsyncStorage gives us a real, persistent, on-device
// data store. The access layer below (get/set per collection)
// is intentionally isolated behind small functions so it can
// be swapped for Firebase/REST calls later without touching
// any screen code — only this file would change.
// ===========================================================

const KEYS = {
  USERS: '@fsm/users',
  REQUESTS: '@fsm/requests',
  REPORTS: '@fsm/reports',
  CUSTOMERS: '@fsm/customers',
  NOTIFICATIONS: '@fsm/notifications',
  SESSION: '@fsm/session',
  SEEDED: '@fsm/seeded',
};

async function getCollection<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T[]) : [];
}

async function setCollection<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

export const generateId = (): string => uuidv4();

// Lightweight non-cryptographic hash — fine for a local demo app,
// NOT intended as production-grade password security.
export function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `h${Math.abs(hash)}`;
}

// ---------- Users ----------
export const UsersDB = {
  getAll: () => getCollection<User>(KEYS.USERS),
  save: async (user: User) => {
    const all = await UsersDB.getAll();
    const idx = all.findIndex((u) => u.id === user.id);
    if (idx >= 0) all[idx] = user;
    else all.push(user);
    await setCollection(KEYS.USERS, all);
  },
  findByEmail: async (email: string) => {
    const all = await UsersDB.getAll();
    return all.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  findById: async (id: string) => {
    const all = await UsersDB.getAll();
    return all.find((u) => u.id === id);
  },
};

// ---------- Customers ----------
export const CustomersDB = {
  getAll: () => getCollection<Customer>(KEYS.CUSTOMERS),
  save: async (customer: Customer) => {
    const all = await CustomersDB.getAll();
    const idx = all.findIndex((c) => c.id === customer.id);
    if (idx >= 0) all[idx] = customer;
    else all.push(customer);
    await setCollection(KEYS.CUSTOMERS, all);
  },
  findById: async (id: string) => {
    const all = await CustomersDB.getAll();
    return all.find((c) => c.id === id);
  },
};

// ---------- Service Requests (Jobs) ----------
export const RequestsDB = {
  getAll: () => getCollection<ServiceRequest>(KEYS.REQUESTS),
  save: async (request: ServiceRequest) => {
    const all = await RequestsDB.getAll();
    const idx = all.findIndex((r) => r.id === request.id);
    if (idx >= 0) all[idx] = request;
    else all.push(request);
    await setCollection(KEYS.REQUESTS, all);
  },
  findById: async (id: string) => {
    const all = await RequestsDB.getAll();
    return all.find((r) => r.id === id);
  },
  forTechnician: async (technicianId: string) => {
    const all = await RequestsDB.getAll();
    return all.filter((r) => r.assignedTechnicianId === technicianId);
  },
};

// ---------- Service Reports ----------
export const ReportsDB = {
  getAll: () => getCollection<ServiceReport>(KEYS.REPORTS),
  save: async (report: ServiceReport) => {
    const all = await ReportsDB.getAll();
    const idx = all.findIndex((r) => r.id === report.id);
    if (idx >= 0) all[idx] = report;
    else all.push(report);
    await setCollection(KEYS.REPORTS, all);
  },
  forRequest: async (requestId: string) => {
    const all = await ReportsDB.getAll();
    return all.filter((r) => r.serviceRequestId === requestId);
  },
};

// ---------- Notifications ----------
export const NotificationsDB = {
  getAll: () => getCollection<AppNotification>(KEYS.NOTIFICATIONS),
  save: async (n: AppNotification) => {
    const all = await NotificationsDB.getAll();
    all.unshift(n);
    await setCollection(KEYS.NOTIFICATIONS, all);
  },
  forUser: async (userId: string) => {
    const all = await NotificationsDB.getAll();
    return all.filter((n) => n.recipientId === userId);
  },
  markRead: async (id: string) => {
    const all = await NotificationsDB.getAll();
    const idx = all.findIndex((n) => n.id === id);
    if (idx >= 0) {
      all[idx].read = true;
      await setCollection(KEYS.NOTIFICATIONS, all);
    }
  },
  markAllRead: async (userId: string) => {
    const all = await NotificationsDB.getAll();
    const updated = all.map((n) =>
      n.recipientId === userId ? { ...n, read: true } : n
    );
    await setCollection(KEYS.NOTIFICATIONS, updated);
  },
};

// ---------- Session ----------
export const SessionDB = {
  setCurrentUserId: (id: string) => AsyncStorage.setItem(KEYS.SESSION, id),
  getCurrentUserId: () => AsyncStorage.getItem(KEYS.SESSION),
  clear: () => AsyncStorage.removeItem(KEYS.SESSION),
};

// ---------- Seed Data ----------
// Populates the local DB with a realistic demo dataset on first
// launch so reviewers / examiners can evaluate the app immediately
// without manually creating jobs, customers, etc.
export async function seedDatabaseIfNeeded(): Promise<void> {
  const seeded = await AsyncStorage.getItem(KEYS.SEEDED);
  if (seeded) return;

  const now = new Date().toISOString();

  const techUser: User = {
    id: 'user-tech-1',
    fullName: 'Ahmad Raza',
    email: 'ahmad.tech@fieldservice.com',
    contactNumber: '+92 300 1234567',
    role: 'technician',
    passwordHash: simpleHash('password123'),
    createdAt: now,
  };

  const adminUser: User = {
    id: 'user-admin-1',
    fullName: 'Sara Khan',
    email: 'sara.admin@fieldservice.com',
    contactNumber: '+92 301 7654321',
    role: 'admin',
    passwordHash: simpleHash('password123'),
    createdAt: now,
  };

  await UsersDB.save(techUser);
  await UsersDB.save(adminUser);

  const customers: Customer[] = [
    {
      id: 'cust-1',
      name: 'Bilal Traders',
      contactNumber: '+92 321 1112233',
      email: 'bilal.traders@example.com',
      serviceLocation: 'Shop 12, Liberty Market, Lahore',
    },
    {
      id: 'cust-2',
      name: 'Hina Fatima',
      contactNumber: '+92 333 4445566',
      email: 'hina.fatima@example.com',
      serviceLocation: 'House 45, DHA Phase 5, Lahore',
    },
    {
      id: 'cust-3',
      name: 'Crescent Textiles Ltd.',
      contactNumber: '+92 42 35678901',
      email: 'ops@crescenttextiles.example.com',
      serviceLocation: 'Plot 9, Industrial Estate, Kot Lakhpat, Lahore',
    },
    {
      id: 'cust-4',
      name: 'Usman Tariq',
      contactNumber: '+92 312 9988776',
      email: 'usman.tariq@example.com',
      serviceLocation: 'Flat 3B, Gulberg III, Lahore',
    },
  ];
  for (const c of customers) await CustomersDB.save(c);

  const requests: ServiceRequest[] = [
    {
      id: 'REQ-1001',
      customerId: 'cust-1',
      customerName: 'Bilal Traders',
      serviceType: 'Internet & Connectivity',
      issueDescription: 'Frequent internet dropouts during business hours.',
      status: 'assigned',
      assignedTechnicianId: techUser.id,
      assignedTechnicianName: techUser.fullName,
      serviceDate: now,
      serviceLocation: customers[0].serviceLocation,
      notes: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'REQ-1002',
      customerId: 'cust-2',
      customerName: 'Hina Fatima',
      serviceType: 'Appliance Repair',
      issueDescription: 'Refrigerator not cooling properly, possible compressor issue.',
      status: 'accepted',
      assignedTechnicianId: techUser.id,
      assignedTechnicianName: techUser.fullName,
      serviceDate: now,
      serviceLocation: customers[1].serviceLocation,
      notes: [
        {
          id: generateId(),
          text: 'Customer confirmed availability after 3 PM.',
          authorId: techUser.id,
          authorName: techUser.fullName,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'REQ-1003',
      customerId: 'cust-3',
      customerName: 'Crescent Textiles Ltd.',
      serviceType: 'Maintenance',
      issueDescription: 'Scheduled quarterly maintenance of HVAC units.',
      status: 'in_progress',
      assignedTechnicianId: techUser.id,
      assignedTechnicianName: techUser.fullName,
      serviceDate: now,
      serviceLocation: customers[2].serviceLocation,
      notes: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'REQ-1004',
      customerId: 'cust-4',
      customerName: 'Usman Tariq',
      serviceType: 'Technical Support',
      issueDescription: 'Wi-Fi router setup and configuration for new connection.',
      status: 'completed',
      assignedTechnicianId: techUser.id,
      assignedTechnicianName: techUser.fullName,
      serviceDate: now,
      serviceLocation: customers[3].serviceLocation,
      notes: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'REQ-1005',
      customerId: 'cust-1',
      customerName: 'Bilal Traders',
      serviceType: 'Installation',
      issueDescription: 'New CCTV camera installation at shop entrance.',
      status: 'pending',
      assignedTechnicianId: null,
      assignedTechnicianName: null,
      serviceDate: now,
      serviceLocation: customers[0].serviceLocation,
      notes: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
  for (const r of requests) await RequestsDB.save(r);

  const reports: ServiceReport[] = [
    {
      id: 'RPT-2001',
      serviceRequestId: 'REQ-1004',
      findings: 'Router was using an outdated firmware causing connection drops.',
      actionsTaken: 'Updated firmware, reconfigured SSID and security settings, tested speed.',
      completionNotes: 'Customer confirmed stable connection at 50 Mbps post-setup.',
      timestamp: now,
    },
  ];
  for (const r of reports) await ReportsDB.save(r);

  const notifications: AppNotification[] = [
    {
      id: generateId(),
      type: 'new_job',
      title: 'New Job Assigned',
      message: 'You have been assigned REQ-1001 (Bilal Traders).',
      relatedRequestId: 'REQ-1001',
      read: false,
      createdAt: now,
      recipientId: techUser.id,
    },
    {
      id: generateId(),
      type: 'reminder',
      title: 'Upcoming Service Visit',
      message: 'Reminder: Maintenance visit for Crescent Textiles Ltd. today.',
      relatedRequestId: 'REQ-1003',
      read: false,
      createdAt: now,
      recipientId: techUser.id,
    },
    {
      id: generateId(),
      type: 'status_update',
      title: 'Job Completed',
      message: 'REQ-1004 was marked completed and a report was filed.',
      relatedRequestId: 'REQ-1004',
      read: true,
      createdAt: now,
      recipientId: techUser.id,
    },
  ];
  for (const n of notifications) await NotificationsDB.save(n);

  await AsyncStorage.setItem(KEYS.SEEDED, 'true');
}

export async function clearAllData(): Promise<void> {
  await Promise.all(Object.values(KEYS).map((k) => AsyncStorage.removeItem(k)));
}
