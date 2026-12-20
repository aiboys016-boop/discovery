import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, RefreshCw, AlertCircle, Check, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import AddBookingModal from '../components/admin/AddBookingModal';
import { deleteItem, getAllBookings, updateBookingStatus } from '../api/adminApi';
import { bookingAmount, bookingGuest, bookingTitle, formatDate, formatMoney } from '../utils/adminFormat';
import StatusBadge from '../components/admin/StatusBadge';

const STATUS_OPTIONS = ['pending', 'confirmed', 'completed', 'cancelled'];
const PAYMENT_OPTIONS = ['pending', 'paid', 'failed', 'refunded'];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAllBookings();
      const list = Array.isArray(res?.data) ? res.data : [];
      setBookings(list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
    } catch (err) {
      setBookings([]);
      setError(err.response?.data?.message || 'Could not load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && String(b.status).toLowerCase() !== statusFilter) return false;
      if (!term) return true;
      const haystack = [b.bookingReference, bookingGuest(b), bookingTitle(b), b.user?.email].join(' ').toLowerCase();
      return haystack.includes(term);
    });
  }, [bookings, search, statusFilter]);

  const handleChange = async (booking, field, value) => {
    setSavingId(booking._id);
    try {
      const res = await updateBookingStatus(booking._id, { [field]: value });
      const updated = res?.data || { ...booking, [field]: value };
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? { ...b, ...updated } : b)));
      showToast('Booking updated');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update booking.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (booking) => {
    const label = booking.bookingReference || booking._id.slice(-8);
    if (!window.confirm(`Remove booking "${label}"?`)) return;
    setSavingId(booking._id);
    try {
      await deleteItem('bookings', booking._id);
      setBookings((prev) => prev.filter((b) => b._id !== booking._id));
      showToast('Booking removed');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove booking.');
    } finally {
      setSavingId(null);
    }
  };

  const handleBookingCreated = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    showToast('Booking created');
  };

  const selectClass =
    'px-2.5 py-1.5 rounded-lg border border-border-light bg-white text-xs font-semibold text-text-dark focus:outline-none focus:ring-2 focus:ring-forest-green/20 disabled:opacity-50';

  return (
    <AdminLayout>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-forest-green text-white text-sm font-semibold shadow-lg">
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}

      <AddBookingModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={handleBookingCreated}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-black text-text-dark">Bookings</h2>
          <p className="text-sm text-muted-text">{loading ? 'Loading…' : `${filtered.length} of ${bookings.length} bookings`}</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-green text-white text-sm font-bold hover:opacity-90 transition-opacity"
          >
            <Plus size={16} />
            <span>Add Booking</span>
          </button>
          <button
            type="button"
            onClick={load}
            className="p-2.5 rounded-xl bg-white border border-border-light hover:bg-beige"
            aria-label="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, guest or item…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-border-light text-sm focus:outline-none focus:ring-2 focus:ring-forest-green/20"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-muted-text text-center">Loading bookings…</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-sm text-muted-text text-center">No bookings found.</p>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border-light bg-[#faf9f6] text-[11px] uppercase tracking-wider text-muted-text">
                    <th className="px-4 py-3 font-bold">Reference</th>
                    <th className="px-4 py-3 font-bold">Guest</th>
                    <th className="px-4 py-3 font-bold">Item</th>
                    <th className="px-4 py-3 font-bold">Dates</th>
                    <th className="px-4 py-3 font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold">Payment</th>
                    <th className="px-4 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((b) => (
                    <tr key={b._id} className="hover:bg-[#faf9f6]">
                      <td className="px-4 py-3 font-mono text-xs text-text-dark">{b.bookingReference || b._id.slice(-8)}</td>
                      <td className="px-4 py-3">
                        <p className="text-text-dark font-semibold">{bookingGuest(b)}</p>
                        {b.user?.email && <p className="text-xs text-muted-text">{b.user.email}</p>}
                      </td>
                      <td className="px-4 py-3 text-text-dark max-w-[220px] truncate">{bookingTitle(b)}</td>
                      <td className="px-4 py-3 text-muted-text whitespace-nowrap">
                        {formatDate(b.startDate)} – {formatDate(b.endDate)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-text-dark">{formatMoney(bookingAmount(b))}</td>
                      <td className="px-4 py-3">
                        <select
                          value={String(b.status || '').toLowerCase()}
                          disabled={savingId === b._id}
                          onChange={(e) => handleChange(b, 'status', e.target.value)}
                          className={selectClass}
                        >
                          {!STATUS_OPTIONS.includes(String(b.status || '').toLowerCase()) && (
                            <option value={String(b.status || '').toLowerCase()}>{b.status}</option>
                          )}
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={b.paymentStatus || 'pending'}
                          disabled={savingId === b._id}
                          onChange={(e) => handleChange(b, 'paymentStatus', e.target.value)}
                          className={selectClass}
                        >
                          {PAYMENT_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={savingId === b._id}
                          onClick={() => handleDelete(b)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden divide-y divide-gray-100">
              {filtered.map((b) => (
                <div key={b._id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-text-dark">{bookingTitle(b)}</p>
                      <p className="text-xs text-muted-text">{bookingGuest(b)}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-xs text-muted-text">
                    {formatDate(b.startDate)} – {formatDate(b.endDate)} · {formatMoney(bookingAmount(b))}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] text-muted-text">{b.bookingReference || b._id.slice(-8)}</p>
                    <button
                      type="button"
                      disabled={savingId === b._id}
                      onClick={() => handleDelete(b)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <select
                      value={String(b.status || '').toLowerCase()}
                      disabled={savingId === b._id}
                      onChange={(e) => handleChange(b, 'status', e.target.value)}
                      className={selectClass}
                    >
                      {!STATUS_OPTIONS.includes(String(b.status || '').toLowerCase()) && (
                        <option value={String(b.status || '').toLowerCase()}>{b.status}</option>
                      )}
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <select
                      value={b.paymentStatus || 'pending'}
                      disabled={savingId === b._id}
                      onChange={(e) => handleChange(b, 'paymentStatus', e.target.value)}
                      className={selectClass}
                    >
                      {PAYMENT_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
