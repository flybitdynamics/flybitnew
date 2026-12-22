export type EnquiryStatus = 'new' | 'contacted';

export interface EnquiryInput {
  name: string;
  phone: string;
  city: string;
  email: string;
  eventType: string;
  date: string;
  budget: string;
  vision: string;
  /** Page the form was sent from, e.g. "/services". */
  page: string;
  /** Filled in the hidden box that people never see: kept, but not emailed. */
  suspectedSpam: boolean;
}

export interface Enquiry extends EnquiryInput {
  id: string;
  status: EnquiryStatus;
  /** Whether the email to the company went out; null while unknown. */
  emailed: boolean | null;
  /** ISO time. */
  createdAt: string;
}
