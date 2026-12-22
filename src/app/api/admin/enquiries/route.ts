import { NextResponse, type NextRequest } from 'next/server';
import { requireAdminSession, unauthorizedResponse } from '@/lib/admin/require-session';
import { isEnquiryStoreConfigured, listEnquiries, updateEnquiry } from '@/lib/enquiries/store';

export async function GET() {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  if (!isEnquiryStoreConfigured()) {
    return NextResponse.json({ error: 'No database is connected, so enquiries are only emailed.' }, { status: 503 });
  }
  try {
    return NextResponse.json({ enquiries: await listEnquiries() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Could not list enquiries:', error);
    return NextResponse.json({ error: 'Could not load the enquiries. Please try again.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  const body = await request.json().catch(() => ({}));
  const id = String(body?.id ?? '');
  const status = body?.status;
  if (!/^[\w-]+$/.test(id) || (status !== 'new' && status !== 'contacted')) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  try {
    await updateEnquiry(id, { status });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Could not update an enquiry:', error);
    return NextResponse.json({ error: 'Could not save the change. Please try again.' }, { status: 500 });
  }
}
