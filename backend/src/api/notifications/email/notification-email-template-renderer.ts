import type { Prisma } from '../../../generated/prisma/client.js';
import type {
  EmailBranding,
  EmailTemplateDocument,
  EmailTemplateNode,
} from './types/notification-email-template.types.js';

const NODE_TYPES = new Set([
  'doc',
  'paragraph',
  'text',
  'hardBreak',
  'bulletList',
  'orderedList',
  'listItem',
]);
const MARK_TYPES = new Set(['bold', 'italic', 'link']);
const TOKEN_PATTERN = /\{\{([A-Za-z][A-Za-z0-9_]*)\}\}/g;
const MAX_NODES = 300;
const MAX_DEPTH = 12;
const MAX_TEXT_LENGTH = 20_000;

export function parseEmailTemplateDocument(
  value: unknown,
): EmailTemplateDocument {
  let nodeCount = 0;
  let textLength = 0;

  const parseNode = (input: unknown, depth: number): EmailTemplateNode => {
    if (
      depth > MAX_DEPTH ||
      typeof input !== 'object' ||
      input === null ||
      Array.isArray(input)
    ) {
      throw new Error('Email body must be a valid rich-text document');
    }

    nodeCount += 1;
    if (nodeCount > MAX_NODES) {
      throw new Error('Email body contains too many elements');
    }

    const record = input as Record<string, unknown>;
    if (typeof record.type !== 'string' || !NODE_TYPES.has(record.type)) {
      throw new Error('Email body contains an unsupported element');
    }

    const node: EmailTemplateNode = { type: record.type };

    if (record.type === 'text') {
      if (typeof record.text !== 'string') {
        throw new Error('Email text nodes must contain text');
      }
      textLength += record.text.length;
      if (textLength > MAX_TEXT_LENGTH) {
        throw new Error('Email body is too long');
      }
      node.text = record.text;
    }

    if (record.marks !== undefined) {
      if (record.type !== 'text') {
        throw new Error('Formatting can only be applied to text');
      }
      if (!Array.isArray(record.marks)) {
        throw new Error('Email text formatting is invalid');
      }
      node.marks = record.marks.map((mark) => {
        if (
          typeof mark !== 'object' ||
          mark === null ||
          Array.isArray(mark) ||
          typeof (mark as Record<string, unknown>).type !== 'string'
        ) {
          throw new Error('Email text formatting is invalid');
        }

        const markRecord = mark as Record<string, unknown>;
        if (!MARK_TYPES.has(markRecord.type as string)) {
          throw new Error('Email text formatting contains an unsupported mark');
        }

        const parsedMark: NonNullable<EmailTemplateNode['marks']>[number] = {
          type: markRecord.type as string,
        };
        if (parsedMark.type === 'link') {
          const attrs = markRecord.attrs;
          if (
            typeof attrs !== 'object' ||
            attrs === null ||
            Array.isArray(attrs) ||
            typeof (attrs as Record<string, unknown>).href !== 'string' ||
            !isSafeLink((attrs as Record<string, unknown>).href as string)
          ) {
            throw new Error(
              'Email links must use an absolute HTTP or HTTPS URL',
            );
          }
          parsedMark.attrs = {
            href: (attrs as Record<string, unknown>).href as string,
          };
        }
        return parsedMark;
      });
    }

    if (record.content !== undefined) {
      if (!Array.isArray(record.content)) {
        throw new Error('Email body structure is invalid');
      }
      node.content = record.content.map((child) => parseNode(child, depth + 1));
    }

    if (
      ['doc', 'paragraph', 'bulletList', 'orderedList', 'listItem'].includes(
        node.type,
      ) &&
      !node.content
    ) {
      node.content = [];
    }

    const childTypes: Record<string, string[]> = {
      doc: ['paragraph'],
      paragraph: ['text', 'hardBreak'],
      bulletList: ['listItem'],
      orderedList: ['listItem'],
      listItem: ['paragraph', 'bulletList', 'orderedList'],
      text: [],
      hardBreak: [],
    };
    if (
      node.content?.some((child) => !childTypes[node.type].includes(child.type))
    ) {
      throw new Error('Email body structure contains an invalid element');
    }

    return node;
  };

  const document = parseNode(value, 0);
  if (document.type !== 'doc' || !document.content?.length) {
    throw new Error('Email body must contain at least one paragraph');
  }
  if (document.content.some((node) => node.type !== 'paragraph')) {
    throw new Error('Email body must contain paragraphs at the top level');
  }

  return document as EmailTemplateDocument;
}

export function getEmailTemplateTokens(
  subject: string,
  body: EmailTemplateDocument,
): string[] {
  const tokens = new Set<string>();
  const collect = (value: string) => {
    for (const match of value.matchAll(TOKEN_PATTERN)) {
      tokens.add(match[1]);
    }
  };

  collect(subject);
  const visit = (node: EmailTemplateNode) => {
    if (node.text) collect(node.text);
    node.content?.forEach(visit);
  };
  body.content.forEach(visit);

  return [...tokens];
}

export function isSafeLink(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 0x20 || code === 0x7f) return false;
  }
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function isSafeColor(value: string): boolean {
  return /^#[\da-f]{6}$/i.test(value);
}

export function toPrismaJson(
  document: EmailTemplateDocument,
): Prisma.InputJsonObject {
  const toNodeJson = (node: EmailTemplateNode): Prisma.InputJsonObject => {
    const result: Record<string, Prisma.InputJsonValue> = { type: node.type };
    if (node.text !== undefined) result.text = node.text;
    if (node.content) result.content = node.content.map(toNodeJson);
    if (node.marks) {
      result.marks = node.marks.map((mark) => {
        const value: Record<string, Prisma.InputJsonValue> = {
          type: mark.type,
        };
        const href = mark.attrs?.href;
        if (typeof href === 'string') value.attrs = { href };
        return value;
      });
    }
    return result;
  };

  return toNodeJson(document);
}

export function renderEmailDocument(
  document: EmailTemplateDocument,
  variables: Record<string, string>,
  linkColor: string,
): { html: string; text: string } {
  const renderNode = (
    node: EmailTemplateNode,
  ): { html: string; text: string } => {
    if (node.type === 'text') {
      const value = interpolate(node.text ?? '', variables);
      let html = escapeHtml(value);
      for (const mark of [...(node.marks ?? [])].reverse()) {
        if (mark.type === 'bold') html = `<strong>${html}</strong>`;
        if (mark.type === 'italic') html = `<em>${html}</em>`;
        if (mark.type === 'link') {
          const href = mark.attrs?.href;
          if (typeof href === 'string' && isSafeLink(href)) {
            html = `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="color:${linkColor};text-decoration:underline">${html}</a>`;
          }
        }
      }
      return { html, text: value };
    }

    if (node.type === 'hardBreak') return { html: '<br />', text: '\n' };

    const children = (node.content ?? []).map(renderNode);
    const html = children.map((child) => child.html).join('');
    const text = children.map((child) => child.text).join('');

    if (node.type === 'paragraph') {
      if (!text.trim()) return { html: '', text: '' };
      return {
        html: `<p style="margin:0 0 16px;line-height:1.6">${html}</p>`,
        text: `${text}\n\n`,
      };
    }
    if (node.type === 'listItem') {
      return {
        html: `<li style="margin:0 0 6px">${html}</li>`,
        text: `• ${text}\n`,
      };
    }
    if (node.type === 'bulletList' || node.type === 'orderedList') {
      return {
        html: `<${node.type === 'bulletList' ? 'ul' : 'ol'} style="margin:0 0 16px;padding-left:24px">${html}</${node.type === 'bulletList' ? 'ul' : 'ol'}>`,
        text,
      };
    }
    if (node.type === 'doc') return { html, text: text.trim() };
    return { html, text };
  };

  const rendered = renderNode(document);
  return { html: rendered.html, text: rendered.text.trim() };
}

export function renderEmailHtml(options: {
  locale: 'uk' | 'en';
  bodyHtml: string;
  subject: string;
  ctaLabel: string | null;
  ctaUrl: string | null;
  branding: EmailBranding;
  footerText: string;
}): string {
  const { locale, bodyHtml, subject, ctaLabel, ctaUrl, branding, footerText } =
    options;
  const headerTextColor = contrastColor(branding.primaryColor);
  const buttonTextColor = contrastColor(branding.buttonColor);
  const button =
    ctaLabel && ctaUrl
      ? `<p style="margin:24px 0"><a href="${escapeHtml(ctaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 20px;border-radius:6px;background:${branding.buttonColor};color:${buttonTextColor};font-weight:600;text-decoration:none">${escapeHtml(ctaLabel)}</a></p>`
      : '';

  return `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5;padding:24px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden"><tr><td style="padding:18px 24px;background:${branding.primaryColor};color:${headerTextColor};font-size:20px;font-weight:700">◈ LiveBid</td></tr><tr><td style="padding:28px 24px"><h1 style="margin:0 0 20px;font-size:20px;line-height:1.35">${escapeHtml(subject)}</h1>${bodyHtml}${button}</td></tr><tr><td style="padding:16px 24px;border-top:1px solid #e4e4e7;color:#71717a;font-size:12px;line-height:1.5">${escapeHtml(footerText)}</td></tr></table></td></tr></table></body></html>`;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function interpolate(
  template: string,
  variables: Record<string, string>,
): string {
  return template.replace(
    TOKEN_PATTERN,
    (_match, name: string) => variables[name] ?? '',
  );
}

function contrastColor(background: string): '#000000' | '#ffffff' {
  const value = Number.parseInt(background.slice(1), 16);
  const red = (value >> 16) & 0xff;
  const green = (value >> 8) & 0xff;
  const blue = value & 0xff;
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.58 ? '#000000' : '#ffffff';
}
