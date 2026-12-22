import { NextResponse, type NextRequest } from 'next/server';
import { emailEnquiry, isEnquiryEmailConfigured } from '@/lib/enquiries/email';
import { isEnquiryStoreConfigured, saveEnquiry, updateEnquiry } from '@/lib/enquiries/store';
import type { EnquiryInput } from '@/lib/enquiries/types';
import { createRateLimit, visitorIp } from '@/lib/rate-limit';

// Saving and emailing together can take longer than the host's shortest limit
export const maxDuration = 60;

const allowEnquiry = createRateLimit(8, 10 * 60 * 1000);

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`No answer within ${ms / 1000} s`)), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

/**
 * An enquiry is both saved and emailed. The visitor is told it arrived only when at least one of the
 * two worked; otherwise they are asked to call or WhatsApp, so no enquiry disappears unnoticed.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return refuse('Something was wrong with the form. Please try again.', 400);

  const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
  const line = (value: unknown, max: number) => text(value, max).replace(/\s+/g, ' ');
  const email = line(body.email, 200);
  const enquiry: EnquiryInput = {
    name: line(body.name, 120),
    phone: line(body.phone, 40),
    city: line(body.city, 120),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
    eventType: line(body.eventType, 80),
    date: line(body.date, 40),
    budget: line(body.budget, 80),
    vision: text(body.vision, 2000),
    page: line(body.page, 200),
    suspectedSpam: line(body.extra_note, 200) !== '',
  };

  // Only what is needed to reach the visitor is required; everything else is optional.
  if (!enquiry.name || !enquiry.phone || !enquiry.city) {
    return refuse('Please fill in your name, phone number and city.', 400);
  }
  if (enquiry.phone.replace(/\D/g, '').length < 10) {
    return refuse('Please enter a 10-digit phone number so we can reach you.', 400);
  }
  if (!allowEnquiry(visitorIp(request))) {
    return refuse('You have sent several enquiries already. Please call or WhatsApp us instead.', 429);
  }

  const saving = isEnquiryStoreConfigured()
    ? withTimeout(saveEnquiry(enquiry), 10_000)
    : Promise.reject(new Error('No enquiry database is configured'));
  const emailing = async () => {
    if (!isEnquiryEmailConfigured()) throw new Error('SMTP_USER / SMTP_PASS are not configured');
    // Suspected spam stays out of the inbox, but only if it was really saved for someone to check.
    if (enquiry.suspectedSpam && (await saving.then(() => true, () => false))) return false;
    await withTimeout(emailEnquiry(enquiry), 25_000);
    return true;
  };
  const [saved, emailed] = await Promise.allSettled([saving, emailing()]);

  if (saved.status === 'rejected') console.error('Enquiry NOT saved:', saved.reason);
  if (emailed.status === 'rejected') console.error('Enquiry NOT emailed:', emailed.reason);

  if (saved.status === 'fulfilled') {
    const sent = emailed.status === 'fulfilled' && emailed.value;
    await withTimeout(updateEnquiry(saved.value, { emailed: sent }), 5_000).catch((error) =>
      console.error('Could not note whether the enquiry was emailed:', error)
    );
  }

  if (saved.status === 'rejected' && emailed.status === 'rejected') {
    return refuse('Sorry, your enquiry could not be sent. Please call or WhatsApp us instead.', 503);
  }
  return NextResponse.json({ success: true });
}
