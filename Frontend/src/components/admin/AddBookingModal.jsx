import React, { useEffect, useMemo, useState } from 'react';
import { X, AlertCircle, CalendarPlus } from 'lucide-react';
import { createAdminBooking } from '../../api/adminApi';
import { getStays } from '../../api/stayApi';
import { getRentals } from '../../api/rentalApi';
import { getGuides } from '../../api/guideApi';

const TYPE_OPTIONS = [
  { value: 'stay', label: 'Stay / Homestay' },
  { value: 'rental', label: 'Bike / Car Rental' },
  { value: 'guide', label: 'Local Guide' },
  { value: 'custom', label: 'Custom / Manual' }
];

const STATUS_OPTIONS = ['confirmed', 'pending', 'completed', 'cancelled'];
const PAYMENT_OPTIONS = ['paid', 'pending', 'failed', 'refunded'];

const toDateInput = (offsetDays = 0) => {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
};

const INITIAL_FORM = () => ({
  type: 'stay',
  optionKey: '',
  itemId: '',
  title: '',
  district: 'Uttarakhand',
  startDate: toDateInput(0),
  endDate: toDateInput(1),
  guests: 1,
  guestName: '',
  guestEmail: '',
  guestPhone: '',
  amount: '',
  status: 'confirmed',
  paymentStatus: 'paid',
  notes: ''
});

function extractRate(item, type) {
  if (!item) return 0;
  if (type === 'stay') return Number(item.pricePerNight || item.pricing?.amount || 0);
  if (type === 'rental') return Number(item.pricePerDay || item.vehicles?.[0]?.pricePerDay || item.pricing?.amount || 0);
  if (type === 'guide') return Number(item.dailyRate || item.pricePerDay || item.pricing?.amount || 1500);
  return 0;
}

export default function AddBookingModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [catalog, setCatalog] = useState({ stay: [], rental: [], guide: [] });
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [amountTouched, setAmountTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setForm(INITIAL_FORM());
    setAmountTouched(false);
    setError('');
    let active = true;
    setCatalogLoading(true);
    Promise.allSettled([getStays(), getRentals(), getGuides()]).then(([staysRes, rentalsRes, guidesRes]) => {
      if (!active) return;
      const toList = (res) => (res.status === 'fulfilled' && Array.isArray(res.value?.data) ? res.value.data : []);
      setCatalog({
        stay: toList(staysRes),
        rental: toList(rentalsRes),
        guide: toList(guidesRes)
      });
      setCatalogLoading(false);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const itemOptions = useMemo(() => {
    const raw = catalog[form.type] || [];
    const seenKeys = new Set();
    return raw.reduce((acc, item, idx) => {
      const itemId = String(item._id || item.id || '').split('_')[0];
      if (!itemId) return acc;
      const key = item.compositeId || `${itemId}_${idx}`;
      if (seenKeys.has(key)) return acc;
      seenKeys.add(key);
      const label = item.name || item.title || item.businessName || 'Untitled Listing';
      const place = item.city || item.district || 'Uttarakhand';
      const rate = extractRate(item, form.type);
      acc.push({ key, itemId, label, place, district: item.district || 'Uttarakhand', rate });
      return acc;
    }, []);
  }, [catalog, form.type]);

  const dayCount = useMemo(() => {
    const s = new Date(form.startDate);
    const e = new Date(form.endDate);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e <= s) return 1;
    return Math.max(1, Math.ceil((e - s) / 86400000));
  }, [form.startDate, form.endDate]);

  useEffect(() => {
    if (amountTouched || !form.optionKey) return;
    const selected = itemOptions.find((o) => o.key === form.optionKey);
    if (selected) {
      setForm((prev) => ({ ...prev, amount: String(selected.rate * dayCount) }));
    }
  }, [form.optionKey, dayCount, itemOptions, amountTouched]);

  if (!isOpen) return null;

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleTypeChange = (nextType) => {
    setAmountTouched(false);
    setForm((prev) => ({ ...prev, type: nextType, optionKey: '', itemId: '', title: '', amount: '' }));
  };

  const handleItemChange = (nextKey) => {
    setAmountTouched(false);
    const picked = itemOptions.find((o) => o.key === nextKey);
    setForm((prev) => ({
      ...prev,
      optionKey: nextKey,
      itemId: picked ? picked.itemId : '',
      title: picked ? picked.label : prev.title,
      district: picked ? picked.district : prev.district,
      amount: picked ? String(picked.rate * dayCount) : ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.guestName.trim()) {
      setError('Guest name is required.');
      return;
    }
    if (!form.itemId && !form.title.trim()) {
      setError('Select a listing or enter a custom title.');
      return;
    }
    const sDate = new Date(form.startDate);
    const eDate = new Date(form.endDate);
    if (Number.isNaN(sDate.getTime()) || Number.isNaN(eDate.getTime()) || eDate <= sDate) {
      setError('End date must be after start date.');
      return;
    }

    const numericAmount = Number(form.amount || 0);
    if (Number.isNaN(numericAmount) || numericAmount < 0) {
      setError('Enter a valid non-negative amount.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createAdminBooking({
        type: form.type,
        itemId: form.itemId || undefined,
        title: form.title.trim(),
        district: form.district.trim() || 'Uttarakhand',
        startDate: form.startDate,
        endDate: form.endDate,
        guests: Number(form.guests) || 1,
        guestName: form.guestName.trim(),
        guestEmail: form.guestEmail.trim(),
        guestPhone: form.guestPhone.trim(),
        amount: numericAmount,
        status: form.status,
        paymentStatus: form.paymentStatus,
        notes: form.notes.trim()
      });
      if (res?.data) {
        onCreated(res.data);
        onClose();
      } else {
        setError(res?.message || 'Unexpected response creating booking.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-xl border border-border-light bg-white text-sm text-text-dark focus:outline-none focus:ring-2 focus:ring-forest-green/20';
  const labelClass = 'block text-xs font-bold text-text-dark mb-1';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-border-light w-full max-w-lg shadow-xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-light bg-[#faf9f6]">
          <div className="flex items-center gap-2">
            <CalendarPlus size={18} className="text-forest-green" />
            <h3 className="text-base font-black text-text-dark">Add Admin Booking</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-muted-text hover:bg-beige"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Booking Type</label>
              <select
                value={form.type}
                onChange={(e) => handleTypeChange(e.target.value)}
                className={inputClass}
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {form.type !== 'custom' ? (
              <div>
                <label className={labelClass}>Catalog Listing (optional)</label>
                <select
                  value={form.optionKey}
                  disabled={catalogLoading}
                  onChange={(e) => handleItemChange(e.target.value)}
                  className={inputClass}
                >
                  <option value="">{catalogLoading ? 'Loading listings…' : '— Manual / Custom Entry —'}</option>
                  {itemOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label} ({opt.place}){opt.rate ? ` · ₹${opt.rate}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className={labelClass}>District</label>
                <input
                  type="text"
                  value={form.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  placeholder="e.g. Nainital"
                  className={inputClass}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Booking Title *</label>
              <input
                type="text"
                required={!form.itemId}
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Homestay, Bike, or Custom trip title"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Total Amount (INR) *</label>
              <input
                type="number"
                min="0"
                required
                value={form.amount}
                onChange={(e) => {
                  setAmountTouched(true);
                  updateField('amount', e.target.value);
                }}
                placeholder="e.g. 2400"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Start Date *</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>End Date *</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => updateField('endDate', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Guests</label>
              <input
                type="number"
                min="1"
                value={form.guests}
                onChange={(e) => updateField('guests', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Guest Name *</label>
              <input
                type="text"
                required
                value={form.guestName}
                onChange={(e) => updateField('guestName', e.target.value)}
                placeholder="Traveler name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Guest Email</label>
              <input
                type="email"
                value={form.guestEmail}
                onChange={(e) => updateField('guestEmail', e.target.value)}
                placeholder="Optional account link"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Guest Phone</label>
              <input
                type="tel"
                value={form.guestPhone}
                onChange={(e) => updateField('guestPhone', e.target.value)}
                placeholder="+91 98..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Booking Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className={inputClass}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Payment Status</label>
              <select
                value={form.paymentStatus}
                onChange={(e) => updateField('paymentStatus', e.target.value)}
                className={inputClass}
              >
                {PAYMENT_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Admin Notes</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Optional pickup point, room note, or offline payment ref"
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-light">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border-light text-sm font-semibold text-text-dark hover:bg-beige"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest-green text-white text-sm font-bold hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? 'Creating…' : 'Create Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
