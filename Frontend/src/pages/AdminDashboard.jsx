import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Sparkles,
  Palette,
  Mountain,
  BedDouble,
  Bike,
  Users,
  CalendarCheck,
  Star,
  Building2,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import { getAdminStats, getAllBookings, getAllPartners, getPendingListingsAdmin } from '../api/adminApi';
import { bookingAmount, bookingGuest, bookingTitle, formatDate, formatMoney } from '../utils/adminFormat';
import StatusBadge from '../components/admin/StatusBadge';

const CONTENT_CARDS = [
  { key: 'destinations', label: 'Destinations', icon: MapPin },
  { key: 'spiritual', label: 'Spiritual', icon: Sparkles },
  { key: 'culture', label: 'Culture', icon: Palette },
  { key: 'activities', label: 'Activities', icon: Mountain },
  { key: 'stays', label: 'Stays', icon: BedDouble },
  { key: 'rentals', label: 'Rentals', icon: Bike },
  { key: 'guides', label: 'Guides', icon: Users },
];

const sumValues = (obj) => Object.values(obj || {}).reduce((a, b) => a + Number(b || 0), 0);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [partners, setPartners] = useState(null);
  const [pendingListings, setPendingListings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    const requests = [
      { label: 'Statistics', run: getAdminStats, set: setStats, valid: (data) => data && typeof data === 'object' && !Array.isArray(data) },
      { label: 'Bookings', run: getAllBookings, set: setBookings, valid: Array.isArray },
      { label: 'Partners', run: getAllPartners, set: setPartners, valid: Array.isArray },
      { label: 'Pending listings', run: getPendingListingsAdmin, set: setPendingListings, valid: Array.isArray },
    ];
    const results = await Promise.allSettled(requests.map(({ run }) => run()));
    const failures = [];
    results.forEach((result, index) => {
      const request = requests[index];
      if (result.status === 'fulfilled' && result.value?.success && request.valid(result.value.data)) {
        request.set(result.value.data);
      } else {
        request.set(null);
        const status = result.status === 'rejected' ? result.reason?.response?.status : null;
        failures.push(`${request.label}${status ? ` (HTTP ${status})` : ''}`);
      }
    });
    if (failures.length) setError(`Some dashboard data could not be loaded: ${failures.join(', ')}. Other available data is shown below.`);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const kpis = [
    { label: 'Users', value: stats?.users ?? 'Unavailable', to: '/admin/users' },
    { label: 'Bookings', value: stats?.bookingsByStatus ? sumValues(stats.bookingsByStatus) : 'Unavailable', to: '/admin/bookings' },
    { label: 'Pending listings', value: pendingListings?.length ?? 'Unavailable', to: '/admin/verification', highlight: (pendingListings?.length ?? 0) > 0 },
    { label: 'Partners', value: partners?.length ?? 'Unavailable', to: '/admin/partners' },
  ];

  const recentBookings = [...(bookings || [])]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black text-text-dark">Overview</h2>
          <p className="text-sm text-muted-text">Content, bookings and partner verification at a glance.</p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-border-light text-sm font-semibold hover:bg-beige disabled:opacity-60"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi) => {
          const card = (
            <div
              className={`bg-white rounded-2xl p-5 border transition-shadow ${
                kpi.highlight ? 'border-amber-300 shadow-sm' : 'border-border-light'
              } ${kpi.to ? 'hover:shadow-md' : ''}`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-muted-text">{kpi.label}</p>
              <p className="text-3xl font-black text-forest-green mt-2">{loading ? '…' : kpi.value}</p>
            </div>
          );
          return kpi.to ? (
            <Link key={kpi.label} to={kpi.to}>
              {card}
            </Link>
          ) : (
            <div key={kpi.label}>{card}</div>
          );
        })}
      </div>

      <section className="mb-8">
        <h3 className="text-sm font-black uppercase tracking-wider text-muted-text mb-3">Content</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {CONTENT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.key}
                to={`/admin/${card.key}`}
                className="group bg-white rounded-2xl p-5 border border-border-light hover:border-forest-green/40 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-beige text-forest-green flex items-center justify-center">
                    <Icon size={19} />
                  </span>
                  <span className="text-2xl font-black text-text-dark">{loading ? '…' : stats?.[card.key] ?? 'Unavailable'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-text-dark">{card.label}</span>
                  <ArrowRight size={16} className="text-muted-text group-hover:text-forest-green group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-sm font-black uppercase tracking-wider text-muted-text mb-3">Operations</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Link to="/admin/verification" className="bg-white rounded-2xl p-5 border border-border-light hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-forest-green mb-2">
              <ShieldCheck size={18} />
              <span className="font-bold text-sm">Verification</span>
            </div>
            <p className="text-2xl font-black text-text-dark">{loading ? '…' : pendingListings?.length ?? 'Unavailable'}</p>
            <p className="text-xs text-muted-text mt-1">Listings waiting for review</p>
          </Link>

          <Link to="/admin/bookings" className="bg-white rounded-2xl p-5 border border-border-light hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-forest-green mb-2">
              <CalendarCheck size={18} />
              <span className="font-bold text-sm">Bookings</span>
            </div>
            <p className="text-2xl font-black text-text-dark">{loading ? '…' : stats?.bookingsByStatus ? sumValues(stats.bookingsByStatus) : 'Unavailable'}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Object.entries(stats?.bookingsByStatus || {}).map(([status, count]) => (
                <span key={status} className="text-[11px] font-semibold text-muted-text">
                  {status}: {count}
                </span>
              ))}
            </div>
          </Link>

          <Link to="/admin/reviews" className="bg-white rounded-2xl p-5 border border-border-light hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-forest-green mb-2">
              <Star size={18} />
              <span className="font-bold text-sm">Reviews</span>
            </div>
            <p className="text-2xl font-black text-text-dark">{loading ? '…' : stats?.reviewsByStatus ? sumValues(stats.reviewsByStatus) : 'Unavailable'}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Object.entries(stats?.reviewsByStatus || {}).map(([status, count]) => (
                <span key={status} className="text-[11px] font-semibold text-muted-text">
                  {status}: {count}
                </span>
              ))}
            </div>
          </Link>

          <Link to="/admin/partners" className="bg-white rounded-2xl p-5 border border-border-light hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-forest-green mb-2">
              <Building2 size={18} />
              <span className="font-bold text-sm">Partners</span>
            </div>
            <p className="text-2xl font-black text-text-dark">{loading ? '…' : partners?.length ?? 'Unavailable'}</p>
            <p className="text-xs text-muted-text mt-1">Registered businesses</p>
          </Link>

          <Link to="/admin/rescue-ops" className="bg-white rounded-2xl p-5 border border-red-200/80 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-red-700 mb-2">
              <ShieldAlert size={18} />
              <span className="font-bold text-sm">Rescue Ops</span>
            </div>
            <p className="text-sm font-bold text-text-dark mt-1">Rescue operations</p>
            <p className="text-xs text-muted-text mt-1">Review available safety tools</p>
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-muted-text">Recent bookings</h3>
          <Link to="/admin/bookings" className="text-xs font-bold text-forest-green hover:underline">
            View all
          </Link>
        </div>
        <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
          {loading ? (
            <p className="p-6 text-sm text-muted-text">Loading…</p>
          ) : bookings === null ? (
            <p className="p-6 text-sm text-muted-text">Recent bookings are unavailable. Try refreshing.</p>
          ) : recentBookings.length === 0 ? (
            <p className="p-6 text-sm text-muted-text">No bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border-light text-[11px] uppercase tracking-wider text-muted-text">
                    <th className="px-4 py-3 font-bold">Reference</th>
                    <th className="px-4 py-3 font-bold">Guest</th>
                    <th className="px-4 py-3 font-bold">Item</th>
                    <th className="px-4 py-3 font-bold">Dates</th>
                    <th className="px-4 py-3 font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentBookings.map((b) => (
                    <tr key={b._id} className="hover:bg-[#faf9f6]">
                      <td className="px-4 py-3 font-mono text-xs text-text-dark">{b.bookingReference || b._id.slice(-8)}</td>
                      <td className="px-4 py-3 text-text-dark">{bookingGuest(b)}</td>
                      <td className="px-4 py-3 text-text-dark">{bookingTitle(b)}</td>
                      <td className="px-4 py-3 text-muted-text whitespace-nowrap">
                        {formatDate(b.startDate)} – {formatDate(b.endDate)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-text-dark">{formatMoney(bookingAmount(b))}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </AdminLayout>
  );
}
