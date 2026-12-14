import { BadRequestException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Locale, NotificationType } from '../src/generated/prisma/client.js';
import {
  DEFAULT_EMAIL_BRANDING,
  getDefaultEmailTemplate,
} from '../src/api/notifications/email/notification-email-defaults.js';
import { NotificationEmailTemplatesService } from '../src/api/notifications/email/notification-email-templates.service.js';
import type { PrismaService } from '../src/infra/prisma/prisma.service.js';

afterEach(() => {
  vi.unstubAllEnvs();
});

function createService() {
  const prisma = {
    notificationEmailTemplate: {
      findMany: vi.fn(async () => []),
      findUnique: vi.fn(async () => null),
      upsert: vi.fn(async ({ create }) => create),
      deleteMany: vi.fn(async () => ({ count: 0 })),
    },
    notificationEmailBranding: {
      findUnique: vi.fn(async () => null),
      upsert: vi.fn(async ({ create }) => create),
      deleteMany: vi.fn(async () => ({ count: 0 })),
    },
  } as unknown as PrismaService;

  return {
    prisma,
    service: new NotificationEmailTemplatesService(prisma),
  };
}

describe('notification email templates service', () => {
  it('returns all localized defaults without requiring saved overrides', async () => {
    const { service } = createService();
    const result = await service.list();

    expect(result.templates).toHaveLength(12);
    expect(result.templates.every((template) => !template.isCustomized)).toBe(
      true,
    );
    expect(result.branding).toEqual(DEFAULT_EMAIL_BRANDING);
  });

  it('rejects variables that do not belong to the selected notification type', async () => {
    const { prisma, service } = createService();
    const template = getDefaultEmailTemplate(
      NotificationType.OUTBID,
      Locale.uk,
    );

    await expect(
      service.saveTemplate({
        ...template,
        subject: 'Unknown {{winnerUsername}}',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.notificationEmailTemplate.upsert.mock.calls).toHaveLength(0);
  });

  it('builds a preview from unsaved content without sending an email', async () => {
    vi.stubEnv('APP_URL', 'https://auction.example');
    const { service } = createService();
    const template = getDefaultEmailTemplate(
      NotificationType.OUTBID,
      Locale.en,
    );
    template.subject = 'Preview: {{lotTitle}}';

    const preview = await service.preview({
      ...template,
      branding: DEFAULT_EMAIL_BRANDING,
    });

    expect(preview.subject).toBe('Preview: Omega Speedmaster');
    expect(preview.html).toContain('Omega Speedmaster');
    expect(preview.html).toContain('https://auction.example/en/lots/42');
    expect(preview.text).toContain(
      'View lot: https://auction.example/en/lots/42',
    );
  });
});
