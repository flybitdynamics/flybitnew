/** Sends a form to the site's server. Throws an Error whose message can be shown to the visitor. */
export async function submitEnquiry(fields: Record<string, string>): Promise<void> {
  let response: Response;
  try {
    response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...fields, page: window.location.pathname }),
    });
  } catch {
    throw new Error('We could not reach our server. Please check your internet and try again, or contact us directly.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    throw new Error(data?.error || 'Sorry, your enquiry could not be sent. Please call or WhatsApp us instead.');
  }
}

/** A WhatsApp link that already carries what the visitor typed, for when the form cannot be sent. */
export function enquiryWhatsAppUrl(fields: Record<string, string>): string {
  const lines = [
    "Hi Flybit, I'd like a quote for a drone show.",
    `Name: ${fields.name ?? ''}`,
    `City: ${fields.city ?? ''}`,
    `Date: ${fields.date ?? ''}`,
    ...(fields.eventType ? [`Event: ${fields.eventType}`] : []),
    ...(fields.budget ? [`Budget: ${fields.budget}`] : []),
    ...(fields.vision ? [`Details: ${fields.vision}`] : []),
  ];
  return `https://wa.me/918238220357?text=${encodeURIComponent(lines.join('\n'))}`;
}
