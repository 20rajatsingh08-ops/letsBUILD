/**
 * letsBUILD Offline Action Queue & Reconnect Sync Engine
 *
 * Manages queued write actions (consent_action, builder_profile, builder_post, plan_snapshot)
 * in localStorage when offline, weak-network mode is active, or the backend is unreachable.
 *
 * Capabilities:
 * - Enqueues actions with unique ID, ISO-8601 timestamp, and 'queued' status.
 * - Flushes/replays queue against the live FastAPI backend once reachable.
 * - Supports weak-network mode toggle for testing and constrained network conditions.
 * - Strict zero-PII guarantee: contact numbers are sanitized to masked tokens (+91 ••••• ••xxx).
 */

import {
  checkBackendHealth,
  submitConsentActionApi,
  saveBuilderProfileApi,
  createBuilderPostApi,
  researchPlan,
  ConsentActionPayload,
  BuilderProfilePayload,
  BuilderPostPayload,
  PlanResearchPayload,
} from './api';

export type OfflineActionKind =
  | 'consent_action'
  | 'builder_profile'
  | 'builder_post'
  | 'plan_snapshot';

export type OfflineActionStatus = 'queued' | 'synced' | 'failed';

export interface QueuedAction<T = unknown> {
  id: string;
  kind: OfflineActionKind;
  payload: T;
  createdAt: string;
  status: OfflineActionStatus;
  syncedAt?: string;
  attempts?: number;
  lastError?: string;
}

export interface FlushResultItem {
  id: string;
  kind: OfflineActionKind;
  success: boolean;
  error?: string;
}

export interface FlushQueueSummary {
  syncedCount: number;
  remainingCount: number;
  results: FlushResultItem[];
}

const QUEUE_STORAGE_KEY = 'letsbuild_offline_action_queue';
const WEAK_NETWORK_KEY = 'letsbuild_weak_network_mode';

let memoryQueue: QueuedAction[] = [];
let memoryWeakNetworkMode = false;

/**
 * Sanitize any payload before storing to localStorage.
 * Enforces zero-PII by replacing raw phone numbers with masked tokens.
 */
function sanitizePayloadForStorage<T>(payload: T): T {
  if (!payload || typeof payload !== 'object') return payload;
  const clone = JSON.parse(JSON.stringify(payload));
  if ('contact' in clone && typeof clone.contact === 'string') {
    const digits = clone.contact.replace(/\D/g, '');
    if (digits.length >= 4) {
      clone.contact = `+91 ••••• ••${digits.slice(-3)}`;
    } else {
      clone.contact = '+91 ••••• •••••';
    }
  }
  return clone;
}

/**
 * Determine if weak-network mode is currently enabled.
 */
export function isWeakNetworkMode(): boolean {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem(WEAK_NETWORK_KEY);
      if (stored !== null) return stored === 'true';
    }
  } catch {
    // Ignore storage access errors
  }
  return memoryWeakNetworkMode;
}

/**
 * Enable or disable weak-network mode.
 */
export function setWeakNetworkMode(enabled: boolean): void {
  memoryWeakNetworkMode = enabled;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(WEAK_NETWORK_KEY, enabled ? 'true' : 'false');
      window.dispatchEvent(
        new CustomEvent('letsbuild:weak-network-change', { detail: { enabled } })
      );
    }
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Retrieve all currently stored offline actions.
 */
export function getQueuedActions(): QueuedAction[] {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memoryQueue = parsed;
          return memoryQueue;
        }
      }
    }
  } catch {
    // Return memory fallback
  }
  return memoryQueue;
}

/**
 * Internal helper to save queue to localStorage and in-memory cache.
 */
function persistQueue(queue: QueuedAction[]): void {
  memoryQueue = queue;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
      window.dispatchEvent(
        new CustomEvent('letsbuild:offline-queue-change', { detail: { queue } })
      );
    }
  } catch {
    // In-memory queue remains active
  }
}

/**
 * Enqueue an action for background synchronization.
 */
export function enqueueOfflineAction<T = unknown>(
  kind: OfflineActionKind,
  payload: T
): QueuedAction<T> {
  const sanitized = sanitizePayloadForStorage(payload);
  const id = `act-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const action: QueuedAction<T> = {
    id,
    kind,
    payload: sanitized,
    createdAt: new Date().toISOString(),
    status: 'queued',
    attempts: 0,
  };

  const queue = getQueuedActions();
  const updated = [action, ...queue];
  persistQueue(updated);
  return action;
}

/**
 * Count total actions with 'queued' status.
 */
export function getPendingActionCount(): number {
  return getQueuedActions().filter((a) => a.status === 'queued').length;
}

/**
 * Clear all actions from the offline queue.
 */
export function clearOfflineQueue(): void {
  persistQueue([]);
}

/**
 * Flush all queued offline actions by replaying them against the FastAPI backend.
 * Successfully synchronized actions are marked 'synced' and cleaned up.
 */
export async function flushOfflineQueue(): Promise<FlushQueueSummary> {
  const queue = getQueuedActions();
  const pending = queue.filter((item) => item.status === 'queued');

  if (pending.length === 0) {
    return {
      syncedCount: 0,
      remainingCount: 0,
      results: [],
    };
  }

  // Check backend health before attempting flush
  const health = await checkBackendHealth();
  if (health.fromFallback) {
    return {
      syncedCount: 0,
      remainingCount: pending.length,
      results: pending.map((item) => ({
        id: item.id,
        kind: item.kind,
        success: false,
        error: 'Backend currently unreachable',
      })),
    };
  }

  let syncedCount = 0;
  const results: FlushResultItem[] = [];
  const currentQueue = [...queue];

  for (const item of pending) {
    try {
      let syncSuccess = false;

      switch (item.kind) {
        case 'consent_action': {
          const res = await submitConsentActionApi(
            item.payload as ConsentActionPayload
          );
          syncSuccess = !res.fromFallback;
          break;
        }
        case 'builder_profile': {
          const res = await saveBuilderProfileApi(
            item.payload as BuilderProfilePayload
          );
          syncSuccess = !res.fromFallback;
          break;
        }
        case 'builder_post': {
          const res = await createBuilderPostApi(
            item.payload as BuilderPostPayload
          );
          syncSuccess = !res.fromFallback;
          break;
        }
        case 'plan_snapshot': {
          const res = await researchPlan(item.payload as PlanResearchPayload);
          syncSuccess = !res.fromFallback;
          break;
        }
      }

      if (syncSuccess) {
        syncedCount++;
        results.push({ id: item.id, kind: item.kind, success: true });
        const target = currentQueue.find((q) => q.id === item.id);
        if (target) {
          target.status = 'synced';
          target.syncedAt = new Date().toISOString();
        }
      } else {
        results.push({
          id: item.id,
          kind: item.kind,
          success: false,
          error: 'Backend returned fallback response during sync',
        });
        const target = currentQueue.find((q) => q.id === item.id);
        if (target) {
          target.attempts = (target.attempts || 0) + 1;
        }
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      results.push({
        id: item.id,
        kind: item.kind,
        success: false,
        error: errMsg,
      });
      const target = currentQueue.find((q) => q.id === item.id);
      if (target) {
        target.attempts = (target.attempts || 0) + 1;
        target.lastError = errMsg;
      }
    }
  }

  // Keep all queued items, plus recent synced items from the last 24 hours
  const cutoffTime = Date.now() - 86400000;
  const cleanedQueue = currentQueue.filter(
    (item) =>
      item.status === 'queued' ||
      (item.status === 'synced' &&
        new Date(item.syncedAt || item.createdAt).getTime() >= cutoffTime)
  );
  persistQueue(cleanedQueue);

  const remainingCount = cleanedQueue.filter((item) => item.status === 'queued').length;
  return {
    syncedCount,
    remainingCount,
    results,
  };
}

// Automatically attempt flush when browser detects online network connectivity
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    setTimeout(() => {
      flushOfflineQueue().catch(() => {});
    }, 1200);
  });
}
