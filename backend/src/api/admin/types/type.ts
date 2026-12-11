import type { AuditAction } from '../admin.service.js';

export type AuditActionType = (typeof AuditAction)[keyof typeof AuditAction];
