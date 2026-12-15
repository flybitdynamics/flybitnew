import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Light Show Near Me | FLYBIT Dynamics India",
  description: "Looking for a drone light show near you? FLYBIT Dynamics flies drone shows in every Indian state, with permissions, crew and fleet handled end to end.",
  keywords: [
    "drone light show near me",
    "drone show near me",
    "drone show company in india",
    "drone light show india",
    "drone show india",
    "book drone show near me"
  ],
  path: '/drone-light-show-near-me',
});

export default function DroneShowNearMeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
