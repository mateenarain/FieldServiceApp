// ===== Core Domain Models =====
// These mirror the "Data Requirements" section of the task brief.

export type UserRole = 'technician' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  contactNumber: string;
  role: UserRole;
  passwordHash: string; // simple hash for demo/local-auth purposes
  createdAt: string;
}

export type ServiceRequestStatus =
  | 'pending'      // newly created, not yet accepted by a technician
  | 'assigned'      // assigned to a technician, awaiting acceptance
  | 'accepted'      // technician accepted the job
  | 'rejected'      // technician rejected the job
  | 'in_progress'   // technician is working on it
  | 'completed';    // job finished, report filed

export type ServiceType =
  | 'Internet & Connectivity'
  | 'Appliance Repair'
  | 'Maintenance'
  | 'Installation'
  | 'Technical Support'
  | 'Other';

export interface ServiceRequest {
  id: string; // Request ID
  customerId: string;
  customerName: string;
  serviceType: ServiceType;
  issueDescription: string;
  status: ServiceRequestStatus;
  assignedTechnicianId: string | null;
  assignedTechnicianName: string | null;
  serviceDate: string; // ISO date
  serviceLocation: string;
  notes: ServiceNote[];
  createdAt: string;
  updatedAt: string;
}

export interface ServiceNote {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

export interface ServiceReport {
  id: string; // Report ID
  serviceRequestId: string; // Service Request Reference
  findings: string;
  actionsTaken: string;
  completionNotes: string;
  timestamp: string;
}

export interface Customer {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  serviceLocation: string;
}

export type NotificationType = 'new_job' | 'status_update' | 'reminder';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedRequestId: string | null;
  read: boolean;
  createdAt: string;
  recipientId: string;
}

// ===== Navigation param types =====
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  JobDetail: { requestId: string };
  CreateReport: { requestId: string };
  CustomerDetail: { customerId: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Jobs: undefined;
  Customers: undefined;
  Notifications: undefined;
  Profile: undefined;
};
