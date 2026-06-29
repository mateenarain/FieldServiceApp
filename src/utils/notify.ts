import { NotificationsDB, generateId } from '../storage/database';
import { ServiceRequest } from '../types';

export async function notifyStatusUpdate(
  userId: string,
  request: ServiceRequest
): Promise<void> {
  const messages: Record<string, string> = {
    accepted: `You accepted job ${request.id} for ${request.customerName}.`,
    rejected: `You rejected job ${request.id} for ${request.customerName}.`,
    in_progress: `Job ${request.id} is now in progress.`,
    completed: `Job ${request.id} was marked as completed.`,
  };
  const message = messages[request.status];
  if (!message) return;

  await NotificationsDB.save({
    id: generateId(),
    type: 'status_update',
    title: 'Job Status Updated',
    message,
    relatedRequestId: request.id,
    read: false,
    createdAt: new Date().toISOString(),
    recipientId: userId,
  });
}

export async function notifyNewJob(userId: string, request: ServiceRequest): Promise<void> {
  await NotificationsDB.save({
    id: generateId(),
    type: 'new_job',
    title: 'New Job Assigned',
    message: `You have been assigned ${request.id} (${request.customerName}).`,
    relatedRequestId: request.id,
    read: false,
    createdAt: new Date().toISOString(),
    recipientId: userId,
  });
}
