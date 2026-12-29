export const WHATSAPP_NUMBER = "916380202766";
/** Same number as WhatsApp, for tap-to-call links. */
export const PHONE_HREF = `tel:+${WHATSAPP_NUMBER}`;
export const PHONE_DISPLAY = "+91 63802 02766";
export const CONTACT_EMAIL = "hello@neoklyn.com";

/** wa.me link with an optional prefilled message. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Where every "book a call" button goes: a WhatsApp chat asking for a time. */
export const CALL_URL = whatsappUrl("Hi NeoKlyn, I'd like to book a call");

export const serviceChoices = new Map([
  ["web", "Web Dev"], ["mobile", "Mobile App"], ["ai-agents", "AI Agents"],
  ["gen-ai", "Gen AI"], ["ecommerce", "Ecommerce"], ["3d", "3D/WebGL"],
  ["demo", "Software Demo"], ["marketing", "Digital Marketing"], ["branding", "UI/UX Design"],
]);
