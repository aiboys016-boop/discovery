export const formatMoney = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return `₹${num.toLocaleString('en-IN')}`;
};

export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const TONES = {
  green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  blue: 'bg-sky-50 text-sky-800 border-sky-200',
  gray: 'bg-stone-100 text-stone-700 border-stone-200',
};

const STATUS_TONE = {
  approved: 'green',
  active: 'green',
  verified: 'green',
  confirmed: 'green',
  completed: 'green',
  paid: 'green',
  confirmed_upper: 'green',
  pending: 'amber',
  pending_verification: 'amber',
  pending_approval: 'amber',
  draft: 'gray',
  hidden: 'gray',
  inactive: 'gray',
  rejected: 'red',
  cancelled: 'red',
  canceled: 'red',
  failed: 'red',
  suspended: 'red',
  revoked: 'red',
  refunded: 'blue',
};

export const statusTone = (status) => {
  const key = String(status || '').toLowerCase();
  return TONES[STATUS_TONE[key] || 'gray'];
};

const BOOKING_TYPE_LABELS = {
  stay: 'Stay',
  rental: 'Rental',
  guide: 'Guide',
  partner_listing: 'Partner listing',
  transport: 'Transport',
};

export const bookingTitle = (booking) =>
  booking?.listingSnapshot?.title ||
  booking?.item?.name ||
  booking?.item?.title ||
  booking?.vehicle?.name ||
  BOOKING_TYPE_LABELS[String(booking?.type || booking?.bookingType || '').toLowerCase()] ||
  booking?.bookingType ||
  booking?.type ||
  'Booking';

export const bookingAmount = (booking) =>
  booking?.pricingSnapshot?.total ?? booking?.totalAmount ?? booking?.amount ?? null;

export const bookingGuest = (booking) =>
  booking?.traveler?.name || booking?.user?.name || booking?.user?.email || 'Guest';
