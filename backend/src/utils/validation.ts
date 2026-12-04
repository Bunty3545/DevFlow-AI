export interface FieldError {
  field: string;
  message: string;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively sanitizes user-controlled JSON payloads:
 * - Strips MongoDB operator injection keys starting with '$'
 * - Strips prototype pollution keys (__proto__, constructor, prototype)
 * - Trims string values and caps excessively long strings (except base64 images)
 */
export function sanitizeValue(value: unknown, keyName = ''): unknown {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (keyName === 'data' && trimmed.startsWith('data:image/')) {
      return trimmed.slice(0, 8 * 1024 * 1024);
    }
    return trimmed.slice(0, 20000);
  }

  if (Array.isArray(value)) {
    return value.slice(0, 500).map((item) => sanitizeValue(item));
  }

  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k) || k.startsWith('$') || k.includes('\0')) {
        continue;
      }
      clean[k] = sanitizeValue(v, k);
    }
    return clean;
  }

  return value;
}

/**
 * Escapes special RegExp metacharacters to prevent ReDoS / regex injection.
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function isNonEmptyString(val: unknown, minLen = 1, maxLen = 500): val is string {
  return typeof val === 'string' && val.trim().length >= minLen && val.trim().length <= maxLen;
}

export function isValidEmail(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isFiniteNumberInRange(val: unknown, min: number, max: number): boolean {
  if (val === undefined || val === null || val === '') return false;
  const num = Number(val);
  return Number.isFinite(num) && num >= min && num <= max;
}

export function isValidDateValue(val: unknown): boolean {
  if (!val) return false;
  const d = new Date(val as string);
  return !Number.isNaN(d.getTime());
}

export function isOneOf<T extends string>(val: unknown, allowed: readonly T[]): val is T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val);
}

export const ALLOWED_ROLES = ['admin', 'officer', 'manager', 'agency'] as const;
export const PUBLIC_REGISTER_ROLES = ['officer', 'manager', 'agency'] as const;
export const PROJECT_STATUSES = ['Not Started', 'In Progress', 'Delayed', 'Critical', 'Completed'] as const;
export const ISSUE_CATEGORIES = [
  'Land Acquisition',
  'Forest & Environment Clearance',
  'Utility Shifting',
  'Funding & Disbursement',
  'Contractor & Labor',
  'Technical & Engineering',
  'Litigation',
  'Other',
] as const;
export const ISSUE_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
export const ISSUE_STATUSES = ['Open', 'In Progress', 'Escalated', 'Resolved', 'Closed'] as const;
export const MILESTONE_STATUSES = ['Pending', 'In Progress', 'Completed', 'Delayed'] as const;
export const UPDATE_REVIEW_STATUSES = ['Approved', 'Rejected'] as const;
export const EXPENDITURE_COMPONENTS = [
  'Civil Works',
  'Land Acquisition',
  'Equipment & Machinery',
  'Project Consultancy',
  'Contingency & Other',
] as const;
