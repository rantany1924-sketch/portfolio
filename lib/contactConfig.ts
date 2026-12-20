/**
 * Single source of truth for Dilux Antany's WhatsApp contact details.
 * Replace WHATSAPP_NUMBER with your full international number (digits only, no + or spaces).
 * Example: '919876543210' for India or '15551234567' for US.
 */
export const WHATSAPP_NUMBER = '910000000000';
export const WHATSAPP_DISPLAY = '+91 00000 00000';
export const CONTACT_EMAIL = 'hello@diluxantany.com';
export const RESPONSE_SLA = 'Replies within 2–4 hours';

export const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
  { label: 'Vimeo', href: 'https://vimeo.com' },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}` },
];

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}
