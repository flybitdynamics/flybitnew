import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { getAdminFirestore, isAdminSdkConfigured } from '../firebase/admin-server';
import type { Enquiry, EnquiryInput, EnquiryStatus } from './types';

// Enquiries hold visitors' names and phone numbers. They are only ever read or written here, on the
// server; the Firestore rules must refuse everyone else (see firebase/firestore.rules.example).
const COLLECTION = 'enquiries';

// Local development without Firebase keeps them in a git-ignored file, so the forms can be tried out.
const DEV_FILE = path.join(/*turbopackIgnore: true*/ process.cwd(), '.dev-data', 'enquiries.json');
const storesInDevFile = () => !isAdminSdkConfigured() && process.env.NODE_ENV === 'development';

function readDevFile(): Enquiry[] {
  return existsSync(DEV_FILE) ? (JSON.parse(readFileSync(DEV_FILE, 'utf8')) as Enquiry[]) : [];
}

function writeDevFile(all: Enquiry[]) {
  mkdirSync(path.dirname(DEV_FILE), { recursive: true });
  writeFileSync(DEV_FILE, JSON.stringify(all, null, 2));
}

export function isEnquiryStoreConfigured(): boolean {
  return isAdminSdkConfigured() || storesInDevFile();
}

export async function saveEnquiry(input: EnquiryInput): Promise<string> {
  const record: Omit<Enquiry, 'id'> = {
    ...input,
    status: 'new',
    emailed: null,
    createdAt: new Date().toISOString(),
  };
  if (storesInDevFile()) {
    const id = `dev-${Date.now()}`;
    writeDevFile([{ id, ...record }, ...readDevFile()]);
    return id;
  }
  return (await getAdminFirestore().collection(COLLECTION).add(record)).id;
}

export async function updateEnquiry(
  id: string,
  change: { status?: EnquiryStatus; emailed?: boolean }
): Promise<void> {
  if (storesInDevFile()) {
    writeDevFile(readDevFile().map((e) => (e.id === id ? { ...e, ...change } : e)));
    return;
  }
  await getAdminFirestore().collection(COLLECTION).doc(id).update(change);
}

/** Newest first. */
export async function listEnquiries(limit = 300): Promise<Enquiry[]> {
  if (storesInDevFile()) return readDevFile().slice(0, limit);
  const snap = await getAdminFirestore()
    .collection(COLLECTION)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Enquiry, 'id'>), id: d.id }));
}
