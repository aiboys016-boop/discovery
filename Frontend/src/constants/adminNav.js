import {
  LayoutDashboard,
  MapPin,
  Sparkles,
  Palette,
  Mountain,
  BedDouble,
  Bike,
  Users,
  UserCog,
  CalendarCheck,
  Star,
  Building2,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

export const ADMIN_NAV = [
  {
    title: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Content',
    items: [
      { to: '/admin/destinations', label: 'Destinations', icon: MapPin },
      { to: '/admin/spiritual', label: 'Spiritual', icon: Sparkles },
      { to: '/admin/culture', label: 'Culture', icon: Palette },
      { to: '/admin/activities', label: 'Activities', icon: Mountain },
      { to: '/admin/stays', label: 'Stays', icon: BedDouble },
      { to: '/admin/rentals', label: 'Rentals', icon: Bike },
      { to: '/admin/guides', label: 'Guides', icon: Users },
    ],
  },
  {
    title: 'Operations',
    items: [
      { to: '/admin/verification', label: 'Verification', icon: ShieldCheck },
      { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
      { to: '/admin/reviews', label: 'Reviews', icon: Star },
      { to: '/admin/partners', label: 'Partners', icon: Building2 },
      { to: '/admin/users', label: 'Users', icon: UserCog },
      { to: '/admin/rescue-ops', label: 'Rescue Ops', icon: ShieldAlert },
    ],
  },
];
