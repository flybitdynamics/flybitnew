'use client';

import { useEffect, useState } from 'react';
import type { Enquiry } from '@/lib/enquiries/types';

type Filter = 'new' | 'contacted' | 'spam' | 'all';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'spam', label: 'Possible spam' },
  { key: 'all', label: 'All' },
];

function matches(enquiry: Enquiry, filter: Filter): boolean {
  if (filter === 'all') return true;
  if (filter === 'spam') return enquiry.suspectedSpam;
  return !enquiry.suspectedSpam && enquiry.status === filter;
}

/** Digits for wa.me: a plain 10-digit number is Indian. */
function whatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

const receivedAt = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('new');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/enquiries', { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Could not load the enquiries.');
        if (active) setEnquiries(data.enquiries);
      })
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  const setStatus = async (enquiry: Enquiry) => {
    const status = enquiry.status === 'new' ? 'contacted' : 'new';
    setError('');
    const res = await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: enquiry.id, status }),
    }).catch(() => null);
    if (!res?.ok) {
      setError('Could not save the change. Please try again.');
      return;
    }
    setEnquiries((all) => all?.map((e) => (e.id === enquiry.id ? { ...e, status } : e)) ?? null);
  };

  const shown = (enquiries ?? []).filter((e) => matches(e, filter));

  return (
    <div>
      <h1 className="font-cormorant text-3xl text-text mb-6">Enquiries</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 text-xs uppercase tracking-wider border rounded-[2px] ${
              filter === key ? 'bg-gold border-gold text-black' : 'border-border text-text-muted'
            }`}
          >
            {label} ({(enquiries ?? []).filter((e) => matches(e, key)).length})
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-6 p-3 border border-red-500/30 bg-red-500/10 text-red-300 text-sm rounded-[2px]">
          {error}
        </div>
      )}
      {!enquiries && !error && <p className="text-text-muted text-sm">Loading...</p>}
      {enquiries && shown.length === 0 && <p className="text-text-muted text-sm">Nothing here.</p>}

      <ul className="space-y-4">
        {shown.map((e) => (
          <li key={e.id} className="bg-dark border border-border rounded-[3px] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-3">
              <h2 className="text-lg text-text font-medium">
                {e.name} <span className="text-text-muted font-normal">· {e.city}</span>
              </h2>
              <span className="text-xs text-text-muted">{receivedAt(e.createdAt)}</span>
            </div>
            <p className="text-sm text-text-muted mb-2">
              {[e.eventType || 'Event not given', e.date || 'Date not given', e.budget || 'Budget not given'].join(' · ')}
            </p>
            {e.vision && <p className="text-sm text-text whitespace-pre-wrap mb-2">{e.vision}</p>}
            {e.emailed === false && !e.suspectedSpam && (
              <p className="text-xs text-yellow-400 mb-2">This one was not emailed to you. It is only here.</p>
            )}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm mt-3">
              <a href={`tel:${e.phone.replace(/[^\d+]/g, '')}`} className="text-gold hover:underline">
                Call {e.phone}
              </a>
              <a
                href={`https://wa.me/${whatsAppNumber(e.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25D366] hover:underline"
              >
                WhatsApp
              </a>
              {e.email && (
                <a href={`mailto:${e.email}`} className="text-text-muted hover:text-text">
                  {e.email}
                </a>
              )}
              <button
                type="button"
                onClick={() => setStatus(e)}
                className="ml-auto border border-border hover:border-gold text-text px-4 py-2 text-xs rounded-[2px]"
              >
                {e.status === 'new' ? 'Mark as contacted' : 'Mark as new'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
