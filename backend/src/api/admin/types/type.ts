import type { LotEvent, Notification } from '../../../generated/prisma/client.js';
import type { LotResponseDto } from '../../lots/dto/lot-response.dto.js';
import type { AuditAction } from '../admin.service.js';

export type AuditActionType = (typeof AuditAction)[keyof typeof AuditAction];

export interface LotChangeResult {
  updated: LotResponseDto;
  events: LotEvent[];
  notifications: Notification[];
}
