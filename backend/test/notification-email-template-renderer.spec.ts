import { describe, expect, it } from 'vitest';
import {
  parseEmailTemplateDocument,
  toPrismaJson,
} from '../src/api/notifications/email/notification-email-template-renderer.js';

describe('notification email template document validation', () => {
  it('keeps only supported rich-text structure and link attributes', () => {
    const document = parseEmailTemplateDocument({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'LiveBid',
              marks: [
                {
                  type: 'link',
                  attrs: {
                    href: 'https://auction.example',
                    target: '_blank',
                    onclick: 'alert(1)',
                  },
                },
              ],
            },
          ],
        },
      ],
    });

    expect(toPrismaJson(document)).toEqual({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'LiveBid',
              marks: [
                {
                  type: 'link',
                  attrs: { href: 'https://auction.example' },
                },
              ],
            },
          ],
        },
      ],
    });
  });

  it('rejects unsupported nodes and unsafe link protocols', () => {
    expect(() =>
      parseEmailTemplateDocument({
        type: 'doc',
        content: [{ type: 'script', text: 'alert(1)' }],
      }),
    ).toThrow('unsupported element');

    expect(() =>
      parseEmailTemplateDocument({
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'open',
                marks: [
                  { type: 'link', attrs: { href: 'javascript:alert(1)' } },
                ],
              },
            ],
          },
        ],
      }),
    ).toThrow('HTTP or HTTPS');
  });
});
