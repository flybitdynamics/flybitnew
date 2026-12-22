import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { withCityExtras } from '@/lib/seo/city-server';

export const metadata: Metadata = withCityExtras(pageMetadata({
  title: "Drone Show in Ahmedabad: Local Team, From ₹4 Lakh | FLYBIT",
  description: "Drone shows in Ahmedabad from a local team: Navratri, weddings, corporate launches and public events across Gujarat. Book FLYBIT Dynamics.",
  keywords: [
    "drone show ahmedabad",
    "drone show in ahmedabad",
    "drone light show ahmedabad",
    "drone show company in gujarat",
    "ahmedabad drone show cost",
    "corporate drone show gujarat"
  ],
  path: '/drone-show-ahmedabad',
}), 'drone-show-ahmedabad', 'Ahmedabad', 'IN-GJ', 23.0225, 72.5714);

export default function AhmedabadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
