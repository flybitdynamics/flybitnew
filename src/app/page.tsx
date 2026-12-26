import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: 'Best Drone Show Company in India | FLYBIT Dynamics',
  description:
    'FLYBIT Dynamics, The Drone Show Company: drone light shows across India for weddings, corporate launches, festivals and government events. Get a quote.',
  path: '/',
});

export default function Page() {
  return <HomePage />;
}
